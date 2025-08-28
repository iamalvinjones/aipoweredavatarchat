import { EventEmitter } from 'events';

const emitter = new EventEmitter();

export function publish(event: string, data: unknown) {
  emitter.emit(event, data);
}

export function subscribe(event: string, cb: (data: unknown) => void) {
  emitter.on(event, cb);
}
