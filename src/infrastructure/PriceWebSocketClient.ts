import { isValidPriceTick } from "../domain/market";
import type { ConnectionStatus, PriceTick } from "../domain/market";

type TickListener = (tick: PriceTick) => void;
type StatusListener = (status: ConnectionStatus) => void;

export class PriceWebSocketClient {
    private socket: WebSocket | null = null;
    private reconnectTimer: number | null = null;
    private reconnectAttempts = 0;
    private manuallyClosed = false;
    private readonly url: string;

    private tickListeners = new Set<TickListener>();
    private statusListeners = new Set<StatusListener>();

    constructor(url: string) {
        this.url = url;
    }

    connect(): void {
        this.manuallyClosed = false;
        this.openSocket("connecting");
    }

    disconnect(): void {
        this.manuallyClosed = true;
        if (this.reconnectTimer !== null) {
            window.clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }

        if (this.socket) {
            this.socket.onopen = null;
            this.socket.onclose = null;
            this.socket.onmessage = null;
            this.socket.onerror = null;
            this.socket.close();
            this.socket = null;
        }

        this.emitStatus("closed");
    }

    onTick(listener: TickListener): () => void {
        this.tickListeners.add(listener);
        return () => this.tickListeners.delete(listener);
    }

    onStatusChange(listener: StatusListener): () => void {
        this.statusListeners.add(listener);
        return () => this.statusListeners.delete(listener);
    }

    private emitStatus(status: ConnectionStatus): void {
        for (const listener of this.statusListeners) {
            listener(status);
        }
    }

    private openSocket(initialStatus: ConnectionStatus): void {
        this.emitStatus(initialStatus);
        const socket = new WebSocket(this.url);
        this.socket = socket;

        socket.onopen = () => {
            this.reconnectAttempts = 0;
            this.emitStatus("open");
        };

        socket.onmessage = (event: MessageEvent<string>) => {
            try {
                const parsed: unknown = JSON.parse(event.data);
                if (isValidPriceTick(parsed)) {
                    for (const listener of this.tickListeners) {
                        listener(parsed);
                    }
                }
            } catch {
                // Ignora tramas malformadas o no JSON
            }
        };

        socket.onerror = () => {
            socket.close();
        };

        socket.onclose = () => {
            if (!this.manuallyClosed) {
                this.emitStatus("closed");
                return;
            }
            this.scheduleReconnect();
        };
    }

    private scheduleReconnect(): void {
        this.emitStatus("reconnecting");
        const delayMs = Math.min(1000 * 2 ** this.reconnectAttempts, 10000);
        this.reconnectAttempts++;

        this.reconnectTimer = window.setTimeout(() => {
            if (!this.manuallyClosed) {
                this.openSocket("reconnecting");
            }
        }, delayMs);
    }
}