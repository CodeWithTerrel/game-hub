import {userId, isSignedIn} from "./user-controller.js";
import {MemoryMatch, TwentyTotal} from "../models/Statistics.js";

/**
 * HandleStats
 * @param {GameID} game
 * @param {boolean} win
 * @param {number} time
 * @param {number} [score]
 * @returns {Promise<void>}
 */
export async function updateStats(game, win, time, score) {
  // if the user doesn't exist, don't update stats
  if (!isSignedIn()) return;
  let gamePlayed = {};
  // store the current userID in case they log out while the first request is being made
  const id = userId;

  const stats = await getStat(game, id);
  //Update gamesPlayed
  if (stats.previousGames.length === 5)
  {
    stats.previousGames.shift();
  }
  stats.gamesPlayed++;
  //Update time played
  stats.totalTime += time;
  //If win then update wins
  if (win) {
    stats.wins++;
    //Update high Score
    if (score > stats.highScore) {
      stats.highScore = score;
    }
    //If new time is faster then update fastestWin
    if (stats.fastestWin > time) {
      stats.fastestWin = time;
    }
  }
  gamePlayed = {
    "date": Date.now(),
    "win": win,
    "score": score,
    "time": time
  };
  stats.previousGames.push(gamePlayed);
  await setStats(game, stats, id);
}

/**
 * This method will get a chosen stat from a desired game
 * @param {GameID} game
 * @param {number} id the ID of the user
 * @returns {Promise<GameStats>}
 */
export async function getStat(game, id=userId) {
  /** @type {UserStats} */
  const stats = await fetch(`/api/stats/${id}`)
    .then(response => {
      if (!response.ok) {
        console.error("UNABLE TO FIND USER, REPORT TO ADMINISTRATOR");
        throw new Error("User not found in database");
      }
      return response.json();
    });
  console.log(stats);
  return stats[game];
}

/**
 * This method will get a chosen stat and update it using the value field
 * @param {GameID} game
 * @param {GameStats} stats
 * @param {number} id the ID of the user
 * @returns {Promise<UserStats>}
 */
export function setStats(game, stats, id=userId) {
  const userStats = {};
  userStats[game] = stats;

  return fetch(`/api/stats/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userStats)
  })
    .then(response => {
      if (!response.ok) {
        console.error("FAILED TO UPDATE STATS");
        throw new Error("Failed to update stats");
      }
      return response.json();
    });
}

/**
 * This function will reset the current users stats
 * @returns {Promise<Response>}
 */
export async function setNewStats(newUserId) {

  const twentyStats = {
    "highScore": 0,
    "gamesPlayed": 0,
    "wins": 0,
    "totalTime": 0,
    "fastestWin": 90000,
    "previousGames": []
  }
  const memoryStats = {
    "highScore": 0,
    "gamesPlayed": 0,
    "wins": 0,
    "totalTime": 0,
    "fastestWin": 90000,
    "previousGames": []
  }
  const returnStats = {
    id: newUserId,
    twenty: twentyStats,
    memory: memoryStats
  };
  return fetch(`/api/stats`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(returnStats)
  });
}

/**
 * Deletes all stats for the given user ID from the backend.
 * @param {number} userId
 * @returns {Promise<void>}
 */
export async function deleteStats(userId) {
  const url = `/api/stats/${userId}`;

  await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  })
    .then(response => {
      if (!response.ok) throw new Error("Failed to delete statistics.");
    })
    .catch(error => {
      throw new Error("Unable to delete statistics, Error: " + error.message);
    });
}

/**
 * Checks if stats exist for the user.
 * @param {number} userId
 * @returns {Promise<boolean>}
 */
export async function hasStats(userId) {
  const url = `/api/stats/${userId}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return false;

    const data = await response.json();
    return data && Object.keys(data).length > 0;
  } catch (error) {
    return false;
  }
}

