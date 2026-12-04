// Polyfills para libs que esperam ambiente Node em browser (ex.: sockjs-client)
const globalAny: any = window as any;

// Exponha global
if (!globalAny.global) {
  globalAny.global = globalAny;
}

// Exponha process
if (!globalAny.process) {
  globalAny.process = { env: { DEBUG: undefined } } as any;
}

// Exponha Buffer
if (!globalAny.Buffer) {
  globalAny.Buffer = [] as any;
}
