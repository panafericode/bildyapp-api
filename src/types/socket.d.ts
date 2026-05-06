import type { IUserDocument } from "../models/User.js";
import type { Socket } from "socket.io";

declare module "socket.io" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Socket {
    user?: IUserDocument;
    companyRoom?: string;
  }
}

export {};
