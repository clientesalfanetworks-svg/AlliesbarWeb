export class ProcessBottleImageDto {
    image_data: string;
    max_volume: number;

    constructor(image_data: string, max_volume: number) {
        this.image_data = image_data;
        this.max_volume = max_volume;
    }
}