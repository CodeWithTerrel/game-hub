export default class Statistics{
  constructor(id, twenty, memory){
    this.id = id;
    this.twenty = twenty;
    this.memory = memory;
  }
}

class TwentyTotal{
  constructor(highScore, gamesPlayed, wins, totalTime, fastestWin, previousGames){
    this.highScore = highScore;
    this.gamesPlayed = gamesPlayed;
    this.wins = wins;
    this.totalTime = totalTime;
    this.fastestWin = fastestWin;
    this.previousGames = previousGames;
  }
}

class MemoryMatch{
  constructor(highScore, gamesPlayed, wins, totalTime, fastestWin, previousGames){
    this.highScore = highScore;
    this.gamesPlayed = gamesPlayed;
    this.wins = wins;
    this.totalTime = totalTime;
    this.fastestWin = fastestWin;
    this.previousGames = previousGames;
  }
}
export {TwentyTotal, MemoryMatch};
