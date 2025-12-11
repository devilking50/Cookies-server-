// stopKeyStore.js
const { v4: uuidv4 } = require('uuid');

class StopKeyStore {
  constructor() {
    this.reset();
  }

  reset() {
    this.key = this.generateKey();
    this.createdAt = Date.now();
    this.serverStart = Date.now();
    this.messagesSent = 0;
    this.loopsCompleted = 0;
    this.active = true;
  }

  generateKey() {
    // generate a readable hex-like key (similar to screenshot)
    return uuidv4().replace(/-/g, '').toUpperCase().slice(0, 16);
  }

  getStatus() {
    const uptimeMs = Date.now() - this.serverStart;
    const uptime = {
      ms: uptimeMs,
      seconds: Math.floor(uptimeMs / 1000)
    };
    return {
      keyStatus: this.active ? 'ACTIVE' : 'INACTIVE',
      stopKey: this.key,
      createdAt: this.createdAt,
      uptime,
      messagesSent: this.messagesSent,
      loopsCompleted: this.loopsCompleted
    };
  }

  verifyAndStop(key) {
    if (!this.active) return { ok: false, message: 'Server already stopped' };
    if (key === this.key) {
      this.active = false;
      return { ok: true };
    } else {
      return { ok: false, message: 'Invalid key' };
    }
  }

  // sample functions to mutate counters
  increaseMessages(n=1) { this.messagesSent += n; }
  increaseLoops(n=1) { this.loopsCompleted += n; }
}

module.exports = new StopKeyStore();
