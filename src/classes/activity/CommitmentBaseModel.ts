import CommitmentStoredClass from "@/classes/activity/CommitmentStoredClass";
import type { CommitmentProps } from "@/interface";
import type { CharacterIdType, CharacterInterface } from "@drincs/pixi-vn";
import { storage } from "@drincs/pixi-vn/storage";

/**
 * The base model of a commitment. I suggest you extend this class to create your own commitment model.
 * You must use the saveCommitment function to save the commitment in the registered commitments.
 * @example
 * ```ts
 * export const miaPlay = new CommitmentBaseModel("mia_play", mia, {
 *     name: "Test",
 *     image: "https://image.jpg",
 *     executionType: ExecutionTypeEnum.INTERACTION,
 *     onRun: (commitment) => {
 *         // Do something
 *     }
 * })
 * saveCommitment(miaPlay)
 * ```
 */
export default class CommitmentBaseModel extends CommitmentStoredClass {
    /**
     * @param id The id of the commitment, it must be unique.
     * @param character The character or characters that are in the commitment and so in the room.
     * @param props The properties of the commitment.
     */
    constructor(
        id: string,
        character:
            | (CharacterInterface | CharacterIdType)
            | (CharacterInterface | CharacterIdType)[]
            | undefined,
        props: CommitmentProps,
    ) {
        super(
            id,
            character ? (Array.isArray(character) ? character : [character]) : [],
            props.onRun,
            {
                executionType: props.executionType,
                priority: props.priority,
                timeSlot: props.timeSlot,
                dateScheduling: props.dateScheduling,
            },
        );
        this._name = props.name || "";
        this._image = props.image;
        this.defaultDisabled = props.disabled || false;
        this.defaultHidden = props.hidden || false;
        this._icon = props.icon;
    }

    private _name: string;
    /**
     * The name of the commitment.
     */
    get name(): string {
        return this._name;
    }

    private _image?: string;
    /**
     * The image of the commitment.
     */
    get image(): string | undefined {
        return this._image;
    }

    private _icon?: string;
    /**
     * The icon of the commitment.
     */
    get icon(): string | undefined {
        return this._icon;
    }

    private defaultDisabled: boolean | string;
    /**
     * Whether is disabled. You can also pass a Pixi'VN flag name.
     */
    get disabled(): boolean {
        const value = this.getStorageProperty<boolean>("disabled") || this.defaultDisabled;
        if (typeof value === "string") {
            return storage.flags.get(value);
        }
        return value;
    }
    set disabled(value: boolean | string) {
        this.setStorageProperty("disabled", value);
    }

    private defaultHidden: boolean | string;
    /**
     * Whether is hidden. You can also pass a Pixi'VN flag name.
     */
    get hidden(): boolean {
        const value = this.getStorageProperty<boolean>("hidden") || this.defaultHidden;
        if (typeof value === "string") {
            return storage.flags.get(value);
        }
        return value;
    }
    set hidden(value: boolean | string) {
        this.setStorageProperty("hidden", value);
    }
}
