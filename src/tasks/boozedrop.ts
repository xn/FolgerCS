import { Quest } from "../engine/task";
import { buy, create, Effect, equip, myMeat, print, use, useFamiliar, useSkill } from "kolmafia";
import {
  $coinmaster,
  $effect,
  $familiar,
  $item,
  $items,
  $location,
  $skill,
  AprilingBandHelmet,
  CommunityService,
  get,
  getKramcoWandererChance,
  have,
  MayamCalendar,
  unequip,
  withChoice,
} from "libram";
import {
  checkTurnSave,
  checkValue,
  forbiddenEffects,
  logTestSetup,
  tryAcquiringEffect,
  useLoathingIdol,
} from "../lib";
import { CombatStrategy } from "grimoire-kolmafia";
import Macro from "../combat";
import { drive } from "libram/dist/resources/2017/AsdonMartin";
import { args } from "../args";
import {
  cheatCard,
  getRemainingCheats,
  getCardsSeen,
} from "libram/dist/resources/2015/DeckOfEveryCard";

export const BoozeDropQuest: Quest = {
  name: "Booze Drop",
  completed: () => CommunityService.BoozeDrop.isDone(),
  tasks: [
    {
      name: "Apriling Band Booze",
      completed: () => !AprilingBandHelmet.have() || have($effect`Apriling Band Celebration Bop`),
      do: () => AprilingBandHelmet.conduct($effect`Apriling Band Celebration Bop`),
      limit: { tries: 1 },
    },
    {
      name: "Item Buff",
      completed: () =>
        !have($item`cosmic bowling ball`) ||
        have($effect`Cosmic Ball in the Air`) ||
        have($effect`Bat-Adjacent Form`),
      do: $location`The Neverending Party`,
      combat: new CombatStrategy().macro(Macro.itemDrop()),
      outfit: {
        back: $item`vampyric cloake`,
        offhand:
          getKramcoWandererChance() >= 1.0
            ? $item`Kramco Sausage-o-Matic™`
            : $item`latte lovers member's mug`,
        acc1: $item`Kremlin's Greatest Briefcase`,
        acc2: $item`Lil' Doctor™ bag`,
        acc3: $item`spring shoes`,
        familiar: $familiar`Pair of Stomping Boots`,
      },
      post: () => useFamiliar($familiar`Left-Hand Man`),
      limit: { tries: 2 },
    },
    {
      name: "Pumpkin Juice",
      ready: () =>
        checkValue($item`pumpkin`, checkTurnSave("BoozeDrop", $effect`Juiced and Jacked`)),
      completed: () =>
        have($effect`Juiced and Jacked`) ||
        (!have($item`pumpkin`) && !have($item`pumpkin juice`)) ||
        args.savepumpkin,
      do: (): void => {
        if (!have($item`pumpkin juice`)) create($item`pumpkin juice`, 1);
        use($item`pumpkin juice`, 1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Loathing Idol Microphone",
      ready: () => checkValue("2002", 3),
      completed: () =>
        have($effect`Spitting Rhymes`) ||
        !have($item`2002 Mr. Store Catalog`) ||
        forbiddenEffects.includes($effect`Spitting Rhymes`),
      do: (): void => {
        buy($coinmaster`Mr. Store 2002`, 1, $item`Loathing Idol Microphone`);
        withChoice(1505, 3, () => useLoathingIdol());
      },
      limit: { tries: 1 },
    },
    {
      name: "Red-soled high heels",
      ready: () => checkValue("2002", 3),
      completed: () =>
        have($item`red-soled high heels`) ||
        !have($item`2002 Mr. Store Catalog`) ||
        get("availableMrStore2002Credits", 0) < 3,
      do: (): void => {
        if (!have($item`Letter from Carrie Bradshaw`)) {
          buy($coinmaster`Mr. Store 2002`, 1, $item`Letter from Carrie Bradshaw`);
        }
        withChoice(1506, 3, () => use($item`Letter from Carrie Bradshaw`));
      },
      limit: { tries: 1 },
    },
    {
      name: "Favorite Bird (Item)",
      completed: () =>
        !have($skill`Visit your Favorite Bird`) ||
        get("_favoriteBirdVisited") ||
        !get("yourFavoriteBirdMods").includes("Item Drops"),
      do: () => useSkill($skill`Visit your Favorite Bird`),
      limit: { tries: 1 },
    },
    {
      name: "Buy Oversized Sparkler",
      ready: () => myMeat() >= 1000,
      completed: () => have($item`oversized sparkler`),
      do: () => buy($item`oversized sparkler`, 1),
      limit: { tries: 1 },
    },
    {
      name: "Feeling Lost",
      completed: () => have($effect`Feeling Lost`) || !have($skill`Feel Lost`),
      do: () => useSkill($skill`Feel Lost`),
      limit: { tries: 1 },
    },
    {
      name: "Contemplate Sauce",
      prepare: () => equip($item`April Shower Thoughts shield`),
      completed: () => have($effect`Lubricating Sauce`),
      do: () => useSkill($skill`Sauce Contemplation`),
      post: () => unequip($item`April Shower Thoughts shield`),
      limit: { tries: 1 },
    },
    {
      name: "Driving Observantly",
      ready: () => args.asdon,
      completed: () => have($effect`Driving Observantly`),
      do: (): void => {
        drive($effect`Driving Observantly`);
      },
      limit: { tries: 3 },
    },
    {
      name: "Mayam",
      ready: () => MayamCalendar.have(),
      completed: () => have($effect`Big Eyes`),
      do: (): void => {
        MayamCalendar.submit("eye meat eyepatch yam4");
      },
      limit: { tries: 1 },
    },
    {
      name: `Cheat At Cards: Wheel of Fortune`,
      completed: () => getCardsSeen().includes("X - The Wheel of Fortune"),
      ready: () => getRemainingCheats() > 0,
      do: () => cheatCard("X - The Wheel of Fortune"),
    },
    {
      name: "Test",
      prepare: (): void => {
        const usefulEffects: Effect[] = [
          $effect`Blessing of the Bird`,
          $effect`Crunching Leaves`,
          $effect`Fat Leon's Phat Loot Lyric`,
          // $effect`Feeling Lost`,
          $effect`Fortunate Resolve`,
          $effect`Heart of Lavender`,
          $effect`I See Everything Thrice!`,
          $effect`items.enh`,
          $effect`Joyful Resolve`,
          $effect`Shadow Waters`,
          $effect`Nearly All-Natural`,
          $effect`The Spirit of Taking`,
          $effect`Singer's Faithful Ocelot`,
          $effect`Steely-Eyed Squint`,
          $effect`Uncucumbered`,
          $effect`One Very Clear Eye`,
        ];
        usefulEffects.forEach((ef) => tryAcquiringEffect(ef, true));
      },
      completed: () => CommunityService.BoozeDrop.isDone(),
      do: (): void => {
        const maxTurns = args.boozelimit;
        const testTurns = CommunityService.BoozeDrop.actualCost();
        if (testTurns > maxTurns) {
          print(`Expected to take ${testTurns}, which is more than ${maxTurns}.`, "red");
          print("Either there was a bug, or you are under-prepared for this test", "red");
          print("Manually complete the test if you think this is fine.", "red");
          print("You may also increase the turn limit in the relay", "red");
        }
        CommunityService.BoozeDrop.run(() => logTestSetup(CommunityService.BoozeDrop), maxTurns);
      },
      outfit: {
        avoid: $items`surprisingly capacious handbag`,
        modifier:
          "1 Item Drop, 2 Booze Drop, -equip broken champagne bottle, switch disembodied hand, switch left-hand man",
      },
      limit: { tries: 1 },
    },
  ],
};
