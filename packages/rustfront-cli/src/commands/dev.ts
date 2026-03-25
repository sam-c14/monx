import { devServerCommand } from './dev-server';

interface DevOptions {
  port?: string;
  open?: boolean;
}

export async function devCommand(options: DevOptions) {
  // Use the new dev server with HMR
  await devServerCommand(options);
}
