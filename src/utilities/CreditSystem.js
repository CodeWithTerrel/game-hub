import {getUser, updateUser} from "./user-controller.js";

export async function awardCredits(userID, amount) {
  //Get the existing record
  const user = await getUser(userID);

  //Calculate new user credit amount
  user.credits += amount;
  console.log("User sesh award" + amount);
  console.log(user.credits);

  //Send the update and return the updated user
  return await updateUser(user);
}

