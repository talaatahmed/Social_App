import { IFriendship } from "../../Common";
import { FriendshipModel } from "../Models";
import { BaseRepository } from "./base.repository";

export class FriendShipRepository extends BaseRepository<IFriendship> {
  constructor() {
    super(FriendshipModel);
  }
}
