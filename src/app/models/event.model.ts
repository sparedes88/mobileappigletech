export class Event {

}

export interface EventFile {
    file: File,
    element: any;
    element_type: 'picture' | 'container';
    file_size: number;
    idResource?: number
    index?: number;
}

export interface SettingsEvent {
    only_recurrents: boolean;
    only_standalone: boolean;
    both_views: boolean;
}