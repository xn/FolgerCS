import { CombatStrategy } from "grimoire-kolmafia";
import {
  adv1,
  autosell,
  buy,
  ceil,
  changeMcd,
  cliExecute,
  create,
  currentMcd,
  equip,
  getCampground,
  getClanName,
  getWorkshed,
  hermit,
  itemAmount,
  myMaxhp,
  myMaxmp,
  myMeat,
  myMp,
  myPrimestat,
  mySign,
  mySoulsauce,
  print,
  restoreHp,
  restoreMp,
  retrieveItem,
  reverseNumberology,
  runChoice,
  storageAmount,
  takeStorage,
  toInt,
  use,
  useSkill,
  visitUrl,
} from "kolmafia";
import {
  $effect,
  $familiar,
  $item,
  $items,
  $location,
  $skill,
  $stat,
  AprilingBandHelmet,
  clamp,
  Clan,
  CommunityService,
  get,
  getKramcoWandererChance,
  have,
  haveInCampground,
  SongBoom,
} from "libram";
import { Quest } from "../engine/task";
import { bestSIT, getGarden, goVote, sellMiscellaneousItems } from "../lib";
import Macro from "../combat";
import { baseOutfit } from "../engine/outfit";
import { args } from "../args";
import {
  cheatCard,
  getRemainingCheats,
  getCardsSeen,
} from "libram/dist/resources/2015/DeckOfEveryCard";
let capeTuned = false;
let duffo = false;
const optimalCape =
  myPrimestat() === $stat`Muscle`
    ? "vampire thrill"
    : myPrimestat() === $stat`Mysticality`
    ? "heck thrill"
    : "robot thrill";

const btorpizza = false;

export const RunStartQuest: Quest = {
  name: "Run Start",
  completed: () => CommunityService.CoilWire.isDone(),
  tasks: [
    {
      name: "Council",
      completed: () => get("lastCouncilVisit") > 0,
      do: () => visitUrl("council.php"),
    },
    {
      name: "Apriling Part 1",
      ready: () => AprilingBandHelmet.canChangeSong(),
      completed: () => have($effect`Apriling Band Patrol Beat`),
      do: (): void => {
        AprilingBandHelmet.conduct($effect`Apriling Band Patrol Beat`);
      },
      limit: { tries: 1 },
    },
    {
      name: "Toot",
      prepare: () => visitUrl("tutorial.php?action=toot"),
      completed: () =>
        get("questM05Toot") === "finished" && !have($item`letter from King Ralph XI`),
      do: () => use($item`letter from King Ralph XI`),
      limit: { tries: 1 },
    },
    {
      name: "Get Rake",
      completed: () => have($item`rake`) || !haveInCampground($item`A Guide to Burning Leaves`),
      do: (): void => {
        cliExecute("leaves");
      },
      limit: { tries: 1 },
    },
    {
      name: "Skeleton Store",
      completed: () => get("questM23Meatsmith") !== "unstarted",
      do: (): void => {
        visitUrl("shop.php?whichshop=meatsmith&action=talk");
        runChoice(1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Overgrown Lot",
      completed: () => get("questM24Doc") !== "unstarted",
      do: (): void => {
        visitUrl("shop.php?whichshop=doc&action=talk");
        runChoice(1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Madness Bakery",
      completed: () => get("questM25Armorer") !== "unstarted",
      do: (): void => {
        visitUrl("shop.php?whichshop=armory&action=talk");
        runChoice(1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Sell Pork Gems",
      completed: () => !have($item`pork elf goodies sack`),
      do: (): void => {
        use($item`pork elf goodies sack`);
        autosell($item`hamethyst`, itemAmount($item`hamethyst`));
        autosell($item`baconstone`, itemAmount($item`baconstone`));
      },
      limit: { tries: 1 },
    },
    {
      name: "SIT Course",
      ready: () => have($item`S.I.T. Course Completion Certificate`),
      completed: () => get("_sitCourseCompleted", false),
      choices: {
        1494: bestSIT,
      },
      do: () => use($item`S.I.T. Course Completion Certificate`),
    },
    {
      name: "Shortsuit",
      completed: () => !itemAmount($item`tiny stillsuit`),
      do: () => equip($familiar`Shorter-Order Cook`, $item`tiny stillsuit`),
    },
    {
      name: "Get Floundry item",
      completed: () => get("_floundryItemCreated") || args.savefloundry,
      do: (): void => {
        retrieveItem($item`troutsers`);
      },
      limit: { tries: 1 },
    },
    {
      name: "Do Pulls",
      completed: () => 5 - get("_roninStoragePulls").split(",").length <= args.savepulls,
      do: () => {
        if (!have($item`troutsers`)) {
          throw "No Troutsers";
        }
        takeStorage($item`cozy scarf`, 1);
        takeStorage($item`Great Wolf's beastly trousers`, 1);
        takeStorage($item`Stick-Knife of Loathing`, 1);
        takeStorage($item`Stephen's lab coat`, 1);
        takeStorage($item`fuzzy earmuffs`, 1);
      },
    },
    {
      name: "Tune Cape",
      ready: () => !capeTuned,
      completed: () => capeTuned,
      do: (): void => {
        cliExecute(`retrocape ${optimalCape}`);
        capeTuned = true;
      },
    },
    {
      name: "Update Replica Store Credits",
      completed: () =>
        !have($item`2002 Mr. Store Catalog`) || get("_2002MrStoreCreditsCollected", true),
      do: () =>
        visitUrl(`inv_use.php?whichitem=${toInt($item`2002 Mr. Store Catalog`)}&which=f0&pwd`),
      limit: { tries: 1 },
    },
    {
      name: `Cheat At Cards: 1952 Mickey Mantle `,
      completed: () => getCardsSeen().includes("1952 Mickey Mantle"),
      ready: () => getRemainingCheats() > 0,
      do: () => cheatCard("1952 Mickey Mantle"),
    },
    {
      name: "Restore mp",
      completed: () => myMp() >= Math.min(50, myMaxmp()),
      prepare: (): void => {
        if (have($item`Newbiesport™ tent`)) use($item`Newbiesport™ tent`);
        sellMiscellaneousItems();
      },
      do: (): void => {
        const currentCost = ceil((50 - myMp()) / 10) * 85;
        if (myMeat() >= currentCost) {
          restoreMp(50);
        }
      },
      outfit: { modifier: "myst, mp, -tie" },
    },
    {
      name: "Numberology",
      ready: () => Object.keys(reverseNumberology()).includes("69"),
      completed: () =>
        get("_universeCalculated") >=
        (get("skillLevel144") > 3 ? 3 : get("skillLevel144")) - args.savenumberology,
      do: () => cliExecute("numberology 69"),
      limit: { tries: 3 },
    },
    {
      name: "BoomBox Meat",
      completed: () =>
        SongBoom.song() === "Total Eclipse of Your Meat" || !have($item`SongBoom™ BoomBox`),
      do: () => SongBoom.setSong("Total Eclipse of Your Meat"),
      limit: { tries: 1 },
    },
    {
      name: "Vote!",
      completed: () => have($item`"I Voted!" sticker`) || !get("voteAlways"),
      do: (): void => {
        visitUrl("place.php?whichplace=town_right&action=townright_vote");
        goVote();
      },
    },
    {
      name: "Daycare Nap",
      completed: () => get("_daycareNap") || !get("daycareOpen"),
      do: () => cliExecute("daycare item"),
      limit: { tries: 1 },
    },
    {
      name: "Scavenge",
      completed: () => get("_daycareGymScavenges") > 0 || !get("daycareOpen"),
      prepare: (): void => {
        cliExecute(`maximize ${myPrimestat()} experience percent`);
      },
      do: (): void => {
        cliExecute("daycare scavenge free");
      },
      limit: { tries: 1 },
    },
    {
      name: "Cosplay Saber",
      completed: () => get("_saberMod") > 0 || !have($item`Fourth of May Cosplay Saber`),
      do: () => cliExecute("saber familiar"),
      limit: { tries: 1 },
    },
    {
      name: "Bird Calendar",
      completed: () => have($skill`Seek out a Bird`) || !have($item`Bird-a-Day calendar`),
      do: () => use($item`Bird-a-Day calendar`),
      limit: { tries: 1 },
    },
    {
      name: "Backup Camera",
      completed: () =>
        !have($item`backup camera`) ||
        (get("backupCameraMode") === "ml" && get("backupCameraReverserEnabled")),
      do: (): void => {
        cliExecute("backupcamera ml");
        if (!get("backupCameraReverserEnabled")) cliExecute("backupcamera reverser");
      },
    },
    {
      name: "Update Garbage Tote",
      completed: () => get("_garbageItemChanged") || !have($item`January's Garbage Tote`),
      do: () => cliExecute("fold broken champagne bottle"),
    },
    {
      name: "Harvest Power Plant",
      completed: () =>
        !have($item`potted power plant`) ||
        get("_pottedPowerPlant")
          .split(",")
          .every((s) => s === "0"),
      do: (): void => {
        visitUrl(`inv_use.php?pwd&whichitem=${toInt($item`potted power plant`)}`);
        get("_pottedPowerPlant")
          .split(",")
          .forEach((s, i) => {
            if (s !== "0") visitUrl(`choice.php?pwd&whichchoice=1448&option=1&pp=${i + 1}`);
          });
      },
      limit: { tries: 1 },
    },
    {
      name: "Looking Glass",
      completed: () => get("_lookingGlass"),
      do: () => visitUrl("clan_viplounge.php?action=lookingglass&whichfloor=2"),
      limit: { tries: 1 },
    },
    {
      name: "Apriling Band Runstart (-com)",
      completed: () => !AprilingBandHelmet.have() || have($effect`Apriling Band Patrol Beat`),
      do: () => AprilingBandHelmet.conduct($effect`Apriling Band Patrol Beat`),
      limit: { tries: 1 },
    },
    {
      name: "Autumnaton",
      completed: () =>
        !have($item`autumn-aton`) || have($item`autumn leaf`) || have($effect`Crunching Leaves`),
      do: () => cliExecute("autumnaton send The Sleazy Back Alley"),
      limit: { tries: 1 },
    },
    {
      name: "Set Workshed",
      completed: () =>
        getWorkshed() === $item`Asdon Martin keyfob (on ring)` ||
        getWorkshed() === $item`model train set`,
      do: (): void => {
        if (args.asdon) {
          use($item`Asdon Martin keyfob (on ring)`);
        } else use($item`model train set`);
      },
    },
    {
      name: "Use Mind Control Device",
      completed: () =>
        currentMcd() >= 10 || !["platypus", "opossum", "marmot"].includes(mySign().toLowerCase()), //This one should be easy, let folks use whatever sign!
      do: () => changeMcd(11),
      limit: { tries: 1 },
    },
    {
      name: "Chewing Gum",
      completed: () => myMeat() <= 600 || get("_cloversPurchased") >= 1,
      do: (): void => {
        buy(1, $item`chewing gum on a string`);
        use(1, $item`chewing gum on a string`);
        if (get("_cloversPurchased") < 3) hermit($item`11-leaf clover`, 1);
      },
      acquire: [{ item: $item`toy accordion` }],
      limit: { tries: 50 },
    },
    {
      name: "Unpack Duffel Bag",
      completed: () => duffo,
      do: () => {
        visitUrl("inventory.php?action=skiduffel&pwd");
        duffo = true;
      },
    },
    {
      name: "Borrowed Time",
      prepare: (): void => {
        create($item`borrowed time`, 1);
      },
      completed: () => get("_borrowedTimeUsed"),
      do: (): void => {
        if (storageAmount($item`borrowed time`) === 0 && !have($item`borrowed time`)) {
          print("Uh oh! You do not seem to have a borrowed time in Hagnk's", "red");
          print(
            "Try to purchase one from the mall with your meat from Hagnk's before re-running instantsccs",
            "red"
          );
        }
        use($item`borrowed time`, 1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Clan Photo Booth Free Kill",
      completed: () =>
        (have($item`Sheriff moustache`) &&
          have($item`Sheriff badge`) &&
          have($item`Sheriff pistol`)) ||
        get("_photoBoothEquipment", 0) >= 3,
      do: (): void => {
        if (getClanName() !== "Bonus Adventures from Hell") {
          const clanWL = Clan.getWhitelisted();
          const bafhWL =
            clanWL.find((c) => c.name === getClanName()) !== undefined &&
            clanWL.find((c) => c.name === "Bonus Adventures from Hell") !== undefined;
          if (!bafhWL) return;
        }

        Clan.with("Bonus Adventures from Hell", () => {
          cliExecute("photobooth item moustache");
          cliExecute("photobooth item badge");
          cliExecute("photobooth item pistol");
        });
      },
      limit: { tries: 3 },
    },
    {
      name: "Kramco",
      prepare: (): void => {
        restoreHp(clamp(1000, myMaxhp() / 2, myMaxhp()));
        restoreMp(50);
      },
      ready: () => getKramcoWandererChance() >= 1.0,
      completed: () => getKramcoWandererChance() < 1.0 || !have($item`Kramco Sausage-o-Matic™`),
      do: (): void => {
        adv1($location`Noob Cave`);
        visitUrl("main.php");
      },
      outfit: () => ({
        ...baseOutfit(),
        offhand: $item`Kramco Sausage-o-Matic™`,
        familiar: $familiar`Homemade Robot`,
        famequip: $item`Toy Cupid bow`,
      }),
      post: (): void => {
        visitUrl("main.php");
      },
      combat: new CombatStrategy().macro(Macro.trySkill($skill`Blow the Purple Candle!`).default()),
    },
  ],
};
