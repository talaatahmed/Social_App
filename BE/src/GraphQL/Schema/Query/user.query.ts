import { GraphQLList } from "graphql";
import { UserResponseType } from "../../Types/user.types";
import UserResolver from "../../Resolvers/user.resolvers";

export class UserQuery {
  private userResolve: UserResolver = new UserResolver();

  resgister() {
    return {
      listUsers: {
        type: new GraphQLList(UserResponseType),
        resolve: this.userResolve.listUsers,
      },
    };
  }
}

export default new UserQuery();
