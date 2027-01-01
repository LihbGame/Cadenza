export interface DesktopFilePayload {
  fileName: string;
  filePath: string;
  isBinary: boolean;
  data: string; // base64 if binary, utf8 text otherwise
}

export interface CadenzaDesktopAPI {
  isDesktop: true;
  platform: string;
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<boolean>;
  isMaximized: () => Promise<boolean>;
  close: () => Promise<void>;
  toggleFullscreen: () => Promise<boolean>;
  setBgColor: (hex: string) => Promise<void>;
  openScoreDialog: () => Promise<DesktopFilePayload | null>;
  saveFileDialog: (options: {
    defaultName: string;
    content: string;
    filters?: Array<{ name: string; extensions: string[] }>;
  }) => Promise<{ saved: boolean; filePath?: string }>;
  getAppInfo: () => Promise<{ version: string; platform: string; isDesktop: boolean }>;
  readSample: (relPath: string) => Promise<Uint8Array | null>;
  onMaximizeChanged: (cb: (isMaximized: boolean) => void) => () => void;
  onOpenedFile: (cb: (payload: DesktopFilePayload) => void) => () => void;
  onTriggerOpenDialog: (cb: () => void) => () => void;
}

declare global {
  interface Window {
    cadenzaDesktop?: CadenzaDesktopAPI;
  }
}
