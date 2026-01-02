import { User } from "./user.model";

export class Settings {
    user?: User;
    language?: string;
    device?: Device;
    organization?: any | undefined;
    lastChurchId?: string;

    constructor() {
    }
}

export interface Device {
    token_fcm: string;
    uuid: string;
    model: string;
    platform: string;
}