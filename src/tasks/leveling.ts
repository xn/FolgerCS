import { Quest } from "../engine/task";
import {
  alliedRadio,
  autosell,
  buy,
  canEquip,
  cliExecute,
  create,
  drink,
  eat,
  Effect,
  equip,
  equippedItem,
  getMonsters,
  getPower,
  haveEffect,
  inebrietyLimit,
  Item,
  itemAmount,
  itemDrops,
  Location,
  mallPrice,
  maximize,
  mpCost,
  myAdventures,
  myBasestat,
  myClass,
  myId,
  myInebriety,
  myLevel,
  myMaxhp,
  myMaxmp,
  myMeat,
  myMp,
  myPrimestat,
  mySoulsauce,
  numericModifier,
  print,
  putCloset,
  restoreHp,
  restoreMp,
  retrieveItem,
  runChoice,
  toItem,
  toSlot,
  use,
  useFamiliar,
  useSkill,
  visitUrl,
} from "kolmafia";
import {
  $class,
  $coinmaster,
  $effect,
  $effects,
  $familiar,
  $item,
  $items,
  $location,
  $monster,
  $skill,
  $slot,
  $stat,
  AutumnAton,
  BloodCubicZirconia,
  clamp,
  CombatLoversLocket,
  ensureEffect,
  get,
  have,
  set,
  SourceTerminal,
  sum,
  uneffect,
  unequip,
} from "libram";
import { CombatStrategy } from "grimoire-kolmafia";
import {
  boomBoxProfit,
  burnLibram,
  checkPurqoise,
  checkValue,
  forbiddenEffects,
  generalStoreXpEffect,
  peridotChoice,
  reagentBalancerEffect,
  reagentBalancerIngredient,
  reagentBalancerItem,
  reagentBoosterEffect,
  reagentBoosterIngredient,
  reagentBoosterItem,
  sellMiscellaneousItems,
  statToMaximizerString,
  tryAcquiringEffect,
  useOffhandRemarkable,
} from "../lib";
import { baseOutfit, docBag, garbageShirt, unbreakableUmbrella } from "../engine/outfit";
import Macro from "../combat";

import { chooseRift } from "libram/dist/resources/2023/ClosedCircuitPayphone";
import {
  cheatCard,
  getRemainingCheats,
  getCardsSeen,
} from "libram/dist/resources/2015/DeckOfEveryCard";
import { args } from "../args";

import {
  discoveredFurniture,
  FURNITURE_PIECES,
  FurniturePiece,
  getStats,
  installedFurniture,
  NEEDS,
  rearrangesRemaining,
  Result,
  setFurniture,
} from "libram/dist/resources/2025/Leprecondo";

const primeStat = statToMaximizerString(myPrimestat());

const baseBoozes = $items`bottle of rum, boxed wine, bottle of gin, bottle of vodka, bottle of tequila, bottle of whiskey`;
const godLobsterChoice = () => (have($item`God Lobster's Ring`) ? 2 : 3);

export function restoreMPEfficiently(): string {
  if (have($item`bat wings`) && get("_batWingsRestUsed", 0) < 11) return "Bat Wings";
  if (have($item`magical sausage`)) return "Sausage";
  if (!get("_latteDrinkUsed", false) && have($item`latte lovers member's mug`)) return "Gulp";
  if (have($item`magical sausage casing`) && myMeat() >= 3000) return "Make Sausage";
  if (have($item`latte lovers member's mug`) && get("_latteRefillsUsed") < 3) return "Refill Latte";
  if (!have($effect`Everything Looks Blue`)) return "Blue Rocket";
  return "No restore available";
}

const mainStatStr = myPrimestat().toString();

const muscleList: Effect[] = [
  $effect`Seal Clubbing Frenzy`,
  $effect`Patience of the Tortoise`,
  $effect`Disdain of the War Snapper`,
  $effect`Go Get 'Em, Tiger!`,
  $effect`Muddled`,
  $effect`Lack of Body-Building`,
  $effect`Adrenaline Rush`,
  // Weapon dmg
  $effect`Carol of the Bulls`,
  $effect`Rage of the Reindeer`,
];

const mysticalityList: Effect[] = [
  $effect`Pasta Oneness`,
  $effect`Saucemastery`,
  $effect`Disdain of She-Who-Was`,
  $effect`Glittering Eyelashes`,
  $effect`Uncucumbered`,
  $effect`We're All Made of Starfish`,
  $effect`Sparkling Consciousness`,
  // Spell dmg
  $effect`Carol of the Hells`,
];

const moxieList: Effect[] = [
  $effect`Disco State of Mind`,
  $effect`Mariachi Mood`,
  $effect`Butt-Rock Hair`,
  $effect`Ten out of Ten`,
  $effect`Pomp & Circumsands`,
  $effect`Sneaky Serpentine Subtlety`,
  // Weapon dmg
  $effect`Carol of the Bulls`,
];

const statEffects =
  mainStatStr === `Muscle`
    ? muscleList
    : mainStatStr === `Mysticality`
    ? mysticalityList
    : moxieList;

const usefulEffects: Effect[] = [
  // ML
  $effect`Pride of the Puffin`,
  $effect`Drescher's Annoying Noise`,
  //$effect`Ur-Kel's Aria of Annoyance`,
  $effect`Misplaced Rage`,

  // Stats
  $effect`Big`,
  $effect`Feeling Excited`,
  $effect`Triple-Sized`,
  $effect`substats.enh`,
  $effect`Broad-Spectrum Vaccine`,
  $effect`Pyrite Pride`,
  $effect`Having a Ball!`,
  // $effect`Think Win-Lose`,
  $effect`Confidence of the Votive`,
  //$effect`Song of Bravado`,
  $effect`Cold as Nice`,
  $effect`Ultraheart`,

  // Xp
  //$effect`Carol of the Thrills`,
  $effect`Wisdom of Others`,
  $effect`Best Pals`,

  // Songs
  //$effect`Stevedave's Shanty of Superiority`,
  //$effect`Ur-Kel's Aria of Annoyance`,
  //$effect`Aloysius' Antiphon of Aptitude`,

  // Spell dmg
];

const prismaticEffects: Effect[] = [
  $effect`Frostbeard`,
  $effect`Intimidating Mien`,
  $effect`Pyromania`,
  $effect`Rotten Memories`,
  $effect`Takin' It Greasy`,
  $effect`Your Fifteen Minutes`,
  $effect`Bendin' Hell`,
];

const wdmgEffects: Effect[] = [
  $effect`Carol of the Bulls`,
  $effect`Disdain of the War Snapper`,
  $effect`Frenzied, Bloody`,
  $effect`Jackasses' Symphony of Destruction`,
  $effect`Rage of the Reindeer`,
  $effect`Scowl of the Auk`,
  $effect`Song of the North`,
  $effect`Tenacity of the Snapper`,
];

let _bestShadowRift: Location | null = null;
export function bestShadowRift(): Location {
  if (!_bestShadowRift) {
    _bestShadowRift =
      chooseRift({
        canAdventure: true,
        sortBy: (l: Location) => {
          const drops = getMonsters(l)
            .map((m) =>
              [
                ...Object.keys(itemDrops(m)).map((s) => toItem(s)),
                m === $monster`shadow guy` &&
                have($skill`Just the Facts`) &&
                myClass() === $class`Pastamancer`
                  ? $item`pocket wish`
                  : m === $monster`shadow spider` &&
                    have($skill`Just the Facts`) &&
                    myClass() === $class`Accordion Thief`
                  ? $item`pocket wish`
                  : $item.none,
              ].filter((i) => i !== $item.none)
            )
            .reduce((acc, val) => acc.concat(val), []);
          return sum(drops, mallPrice);
        },
      }) ?? $location.none;
    if (_bestShadowRift === $location.none && have($item`closed-circuit pay phone`)) {
      throw new Error("Failed to find a suitable Shadow Rift to adventure in");
    }
  }
  return _bestShadowRift;
}

function sendAutumnaton(): void {
  if (AutumnAton.availableLocations().includes(bestShadowRift()) && have($item`autumn-aton`))
    AutumnAton.sendTo(bestShadowRift());
}

export const LevelingQuest: Quest = {
  name: "Leveling",
  completed: () =>
    get("csServicesPerformed").split(",").length > 1 ||
    (have($effect`Spit Upon`) &&
      have($item`short stack of pancakes`) &&
      myBasestat(myPrimestat()) >= 200),
  tasks: [
    {
      name: "Eat Magical Sausages",
      ready: () => myAdventures() < 1 && have($item`magical sausage casing`),
      completed: () => get("_sausagesMade") >= 1,
      do: (): void => {
        if (restoreMPEfficiently() === "Sausage") eat($item`magical sausage`, 1);
        else {
          create($item`magical sausage`, 1);
          eat($item`magical sausage`, 1);
        }
      },
      post: () => autosell($item`meat stack`, itemAmount($item`meat stack`)),
      limit: { tries: 1 },
    },
    {
      name: "Radio",
      // eslint-disable-next-line libram/verify-constants
      ready: () => have($item`Allied Radio Backpack`) && get("_alliedRadioDropsUsed", 0) < 3,
      completed: () => get("_alliedRadioWildsunBoon", false),
      do: () => {
        alliedRadio("wildsun boon");
      },
      limit: { tries: 1 },
    },
    {
      name: "LED Candle",
      completed: () => !have($item`LED candle`) || get("ledCandleMode", "") === "reading",
      do: () => cliExecute("jillcandle reading"),
      limit: { tries: 1 },
    },
    {
      name: "Configure Leprecondo",
      completed: () =>
        !have($item`Leprecondo`) ||
        get("instant_skipLeprecondo", false) ||
        rearrangesRemaining() <= 0 ||
        installedFurniture().filter((furniture) => furniture !== "empty").length >=
          Math.min(4, discoveredFurniture().length),
      do: () => {
        visitUrl("inv_use.php?whichitem=11861&which=f0&pwd"); // Update discovered furnitures

        // Dictate the priority of the effects we want (starting from the most desirable)
        const effectPriorityList = [
          $effect`Your Days Are Numbed`,
          $effect`Vicarious Sweat`,
          $effect`Alone with Your Thoughts`,
          $effect`Work Out Smarter, Not Harder`,
          $effect`Moist Night's Sleep`,
          $effect`Spacious Night's Sleep`,
          $effect`Tired Muscles`,
          ...$effects`Gym Bros, Well Stimulated, Wasting Time`.sort(
            (a, b) =>
              numericModifier(a, `${mainStatStr} Percent`) -
              numericModifier(b, `${mainStatStr} Percent`)
          ),
          $effect`You Might Have Gotten Wet`,
          $effect`Counter Intelligence`,
          $effect`Good Night's Sleep`,
          $effect`Sur La Table`,
        ];

        function getResultEffect(result: Result): Effect {
          if (result instanceof Item) return $effect.none;
          else if (result instanceof Array) return $effect.none;
          else return result.effect;
        }

        function priorityValue(furniture: FurniturePiece): number {
          if (furniture === FURNITURE_PIECES[0]) return 2000;
          const furnitureStats = getStats(furniture);
          const values = NEEDS.map((need) => {
            if (!Object.keys(furnitureStats).includes(need)) return 1000;
            const idx = effectPriorityList.indexOf(
              getResultEffect(furnitureStats[need] ?? $item.none)
            );
            return idx >= 0 ? idx : 1000;
          });
          return Math.min(...values);
        }

        const availableFurnitures = discoveredFurniture();
        availableFurnitures.sort((a, b) => priorityValue(a) - priorityValue(b)).slice(0, 4);

        setFurniture(
          availableFurnitures.at(0) ?? FURNITURE_PIECES[0],
          availableFurnitures.at(1) ?? FURNITURE_PIECES[0],
          availableFurnitures.at(2) ?? FURNITURE_PIECES[0],
          availableFurnitures.at(3) ?? FURNITURE_PIECES[0]
        );
      },
      limit: { tries: 1 },
    },
    {
      name: "Smile of Lyle",
      ready: () => have($item`candy cane sword cane`),
      completed: () => get("_lyleFavored"),
      do: () => cliExecute("monorail buff"),
    },
    {
      name: "Telescope",
      completed: () => get("telescopeLookedHigh"),
      do: () => cliExecute("telescope look high"),
    },
    {
      name: "Offhand Remarkable Maybe",
      ready: () => useOffhandRemarkable(),
      completed: () => have($effect`Offhand Remarkable`) || get("_aug13Cast", false),
      do: () => useSkill($skill`Aug. 13th: Left/Off Hander's Day!`),
      limit: { tries: 1 },
    },
    {
      name: "Scorched Earth",
      ready: () => checkValue($item`Napalm In The Morning™ candle`, 1),
      completed: () => !have($item`Napalm In The Morning™ candle`) || have($effect`Scorched Earth`),
      do: () => use($item`Napalm In The Morning™ candle`),
      limit: { tries: 1 },
    },
    {
      name: "Bird Blessing",
      ready: () => myClass() !== $class`Disco Bandit`,
      completed: () => !have($skill`Seek out a Bird`) || have($effect`Blessing of the Bird`),
      do: () => useSkill($skill`Seek out a Bird`),
      limit: { tries: 1 },
    },
    {
      name: "Dog Love",
      completed: () =>
        !have($skill`Only Dogs Love a Drunken Sailor`) ||
        have($effect`Only Dogs Love a Drunken Sailor`),
      do: () => useSkill($skill`Only Dogs Love a Drunken Sailor`),
      limit: { tries: 1 },
    },
    {
      name: "BCZ Dial it up to 11",
      completed: () =>
        !BloodCubicZirconia.have() ||
        BloodCubicZirconia.timesCast($skill`BCZ: Dial it up to 11`) > 0 ||
        have($effect`Up To 11`),
      do: () => {
        useSkill($skill`BCZ: Dial it up to 11`);
        tryAcquiringEffect($effect`Best Pals`, true);
        tryAcquiringEffect($effect`Ultraheart`, true);
      },
      outfit: {
        acc1: $item`blood cubic zirconia`,
        acc2: $item`Heartstone`,
      },
      limit: { tries: 1 },
    },
    {
      name: "Clan Shower",
      completed: () => get("_aprilShower"),
      do: (): void => {
        const aprilShowerEffect: Effect = {
          Muscle: $effect`Muscle Unbound`,
          Mysticality: $effect`Thaumodynamic`,
          Moxie: $effect`So Fresh and So Clean`,
        }[mainStatStr];
        ensureEffect(aprilShowerEffect);
      },
      limit: { tries: 1 },
    },
    {
      name: "Mainstat Gaze",
      completed: () =>
        ((have($effect`Inscrutable Gaze`) || !have($skill`Inscrutable Gaze`)) &&
          myPrimestat() === $stat`Mysticality`) ||
        ((have($effect`Patient Smile`) || !have($skill`Patient Smile`)) &&
          myPrimestat() === $stat`Muscle`) ||
        ((have($effect`Knowing Smile`) || !have($skill`Knowing Smile`)) &&
          myPrimestat() === $stat`Moxie`),
      do: (): void => {
        const mainStatGainEffect: Effect = {
          Muscle: $effect`Patient Smile`,
          Mysticality: $effect`Inscrutable Gaze`,
          Moxie: $effect`Knowing Smile`,
        }[mainStatStr];
        ensureEffect(mainStatGainEffect);
      },
      limit: { tries: 5 },
    },
    {
      name: "Hot in Herre",
      completed: () =>
        have($effect`Hot in Herre`) ||
        !have($item`2002 Mr. Store Catalog`) ||
        forbiddenEffects.includes($effect`Hot in Herre`),
      do: (): void => {
        if (!have($item`Charter: Nellyville`)) {
          buy($coinmaster`Mr. Store 2002`, 1, $item`Charter: Nellyville`);
        }
        use($item`Charter: Nellyville`, 1);
      },
      limit: { tries: 3 },
    },
    {
      name: "Wardrobe-o-matic",
      ready: () => myLevel() >= 20 && have($item`wardrobe-o-matic`),
      completed: () => get("_wardrobeUsed", false),
      do: (): void => {
        use($item`wardrobe-o-matic`);
        cliExecute("set _wardrobeUsed = true");
      },
      limit: { tries: 1 },
    },
    {
      name: "Crimbo Candy",
      completed: () => get("_candySummons", 0) > 0 || !have($skill`Summon Crimbo Candy`),
      do: () => useSkill($skill`Summon Crimbo Candy`),
      limit: { tries: 1 },
    },
    {
      name: "Open Mayday",
      ready: () => have($item`MayDay™ supply package`) && !args.savemayday,
      completed: () => !have($item`MayDay™ supply package`),
      do: (): void => {
        use($item`MayDay™ supply package`);
        if (have($item`space blanket`)) autosell($item`space blanket`, 1);
      },
      limit: { tries: 1 },
    },
    {
      name: "Extra Buffs",
      prepare: () => equip($item`April Shower Thoughts shield`),
      completed: () => have($effect`Thoughtful Empathy`),
      do: () => {
        visitUrl("inventory.php?action=shower&pwd");

        useSkill($skill`Disco Aerobics`);
        useSkill($skill`Patience of the Tortoise`);
        useSkill($skill`Empathy of the Newt`);
        unequip($item`April Shower Thoughts shield`);
      },
      limit: { tries: 1 },
    },
    {
      name: "Lathe",
      prepare: () => visitUrl("shop.php?whichshop=lathe"),
      completed: () =>
        have($item`weeping willow wand`) ||
        !have($item`SpinMaster™ lathe`) ||
        have($item`ebony epee`) ||
        get("_spinmasterLatheVisited", false),
      do: (): void => {
        if (!have($item`Staff of Simmering Hatred`)) {
          retrieveItem($item`weeping willow wand`);
        } else if (!have($item`candy cane sword cane`) || !have($item`Stick-Knife of Loathing`))
          retrieveItem($item`ebony epee`);
        else retrieveItem($item`weeping willow wand`);
      },
      limit: { tries: 1 },
    },
    {
      name: `Cheat At Cards: Forest`,
      completed: () => getCardsSeen().includes("Forest"),
      ready: () => getRemainingCheats() > 0,
      do: () => cheatCard("Forest"),
    },
    {
      name: "Sell Mickey Mantle",
      completed: () => !have($item`1952 Mickey Mantle card`),
      do: () => autosell(1, $item`1952 Mickey Mantle card`),
    },
    {
      name: "Use Ten-Percent Bonus",
      prepare: (): void => {
        if (get("getawayCampsiteUnlocked")) {
          visitUrl("place.php?whichplace=campaway&action=campaway_sky");
          if (!have($effect`That's Just Cloud-Talk, Man`)) print("No cloud talk today :(");
        }
        cliExecute(`maximize ${myPrimestat()} experience percent`);
      },
      completed: () => !have($item`a ten-percent bonus`),
      do: () => use($item`a ten-percent bonus`, 1),
      limit: { tries: 1 },
    },
    {
      name: "Bastille",
      prepare: (): void => {
        cliExecute(`maximize ${myPrimestat()} experience percent`);
      },
      completed: () => get("_bastilleGames") > 0 || !have($item`Bastille Battalion control rig`),
      do: () => cliExecute("bastille.ash mainstat brutalist"),
      limit: { tries: 1 },
    },
    {
      name: "Consult Fortune Teller",
      completed: () => get("_clanFortuneBuffUsed") || args.savefortune,
      do: () => cliExecute(`fortune buff ${statToMaximizerString(myPrimestat())}`),
      limit: { tries: 1 },
    },
    {
      name: "Use General Store Statboost",
      prepare: (): void => {
        sellMiscellaneousItems();
        if (checkPurqoise(250)) autosell($item`porquoise`, 1);
      },
      completed: () => have(generalStoreXpEffect),
      do: () => ensureEffect(generalStoreXpEffect),
    },
    {
      name: "Bakery Pledge",
      prepare: (): void => {
        restoreHp(clamp(1000, myMaxhp() / 2, myMaxhp()));
        restoreMp(50);
        [...usefulEffects, ...statEffects].forEach((ef) => tryAcquiringEffect(ef));
        docBag();
        restoreMp(50);
      },
      ready: () => !get("snojoAvailable"),
      completed: () =>
        have($effect`Citizen of a Zone`) ||
        !have($familiar`Patriotic Eagle`) ||
        get("_citizenZone").includes("Madness") ||
        ((get("_shatteringPunchUsed") >= 3 || !have($skill`Shattering Punch`)) &&
          (get("_gingerbreadMobHitUsed") || !have($skill`Gingerbread Mob Hit`))),
      do: $location`Madness Bakery`,
      combat: new CombatStrategy().macro(
        Macro.trySkill($skill`%fn, let's pledge allegiance to a Zone`)
          .trySkill($skill`Chest X-Ray`)
          .trySkill($skill`Gingerbread Mob Hit`)
          .trySkill($skill`Shattering Punch`)
          .default()
      ),
      outfit: () => ({
        shirt: $item`Jurassic Parka`,
        familiar: $familiar`Patriotic Eagle`,
        modes: { parka: "spikolodon" },
      }),
      post: (): void => {
        sellMiscellaneousItems();
        boomBoxProfit();
      },
      limit: { tries: 2 },
    },
    {
      name: "Sept-ember Mouthwash",
      prepare: () => {
        const effects: Effect[] = [
          $effect`Elemental Saucesphere`,
          $effect`Scarysauce`,
          $effect`Scariersauce`,
          // eslint-disable-next-line libram/verify-constants
          $effect`Feel Peaceful`,
          $effect`Astral Shell`,
        ];
        effects.forEach((ef) => tryAcquiringEffect(ef));
      },
      completed: () =>
        !have($item`Sept-Ember Censer`) || have($item`bembershoot`) || args.saveembers,
      do: (): void => {
        if (!have($effect`Hammertime`)) {
          if (!have($item`too legit potion`)) create($item`too legit potion`);
          use($item`too legit potion`);
        }
        if (!have($effect`Hammertime`)) throw new Error("Failed to get Hammertime!");
        // Saber a camel
        if (
          have($familiar`Melodramedary`) &&
          have($item`Fourth of May Cosplay Saber`) &&
          !get("_entauntaunedToday")
        ) {
          const weapon = equippedItem($slot`weapon`);
          useFamiliar($familiar`Melodramedary`);
          equip($item`Fourth of May Cosplay Saber`);
          visitUrl("/main.php?action=camel");
          runChoice(1);
          useFamiliar($familiar`Exotic Parrot`);
          equip(weapon);
        }

        if (!have($effect`Cold as Nice`) && have($item`Beach Comb`))
          tryAcquiringEffect($effect`Cold as Nice`);

        // Grab Embers
        visitUrl("shop.php?whichshop=september");

        // Grab Bembershoot
        visitUrl(`shop.php?whichshop=september&action=buyitem&quantity=1&whichrow=1516&pwd`);

        // Grab Mouthwashes
        visitUrl("shop.php?whichshop=september&action=buyitem&quantity=3&whichrow=1512&pwd");

        cliExecute(`maximize ${primeStat} experience percent, switch left-hand man`);

        // Re-maximize cold res after getting bembershoots
        cliExecute(
          "maximize cold res, switch left-hand man, switch exotic parrot, switch Cooler Yeti"
        );

        const result = maximize("cold res", 0, 0, true, true);

        // Find shirt-specific equipment
        const shirt = result.find(
          (action) => action.command.includes("equip") && toSlot(action.item) === $slot`shirt`
        );

        // Calculate totalScore and shirtScore
        const totalScore = result.reduce((sum, item) => sum + item.score, 0);
        const shirtScore = shirt ? shirt.score : 0;

        // Calculate xpGain and shirtSwap
        const xpGain = 7 * totalScore ** 1.7;
        const shirtSwap = 7 * (totalScore - shirtScore) ** 1.7 * 1.25;

        if (!have($item`troutsers`)) {
          throw "No Troutsers";
        }
        equip($item`troutsers`); // Ensure we have the trousers equipped
        equip($item`prismatic beret`);

        use($item`Mmm-brr! brand mouthwash`, 1);
      },
      limit: { tries: 1 },
      outfit: () => ({
        modifier: `10 cold res, 1 ${primeStat} experience percent, 0.2 familiar weight, switch Cooler Yeti, switch exotic parrot, switch left-hand man`,
        modes: { parka: "kachungasaur", retrocape: ["vampire", "hold"] },
        hat: $item`prismatic beret`,
        pants: $item`troutsers`,
      }),
    },
    {
      name: "Racecar Bob",
      completed: () => have($item`mesh cap`),
      do: (): void => {
        CombatLoversLocket.reminisce($monster`Racecar Bob`);
      },
      outfit: () => ({
        ...baseOutfit(),
        shirt: $item`Jurassic Parka`,
        modes: { parka: "dilophosaur" },
        familiar: $familiar`Homemade Robot`,
        famequip: $item`Toy Cupid bow`,
      }),
      combat: new CombatStrategy().macro(
        Macro.trySkill($skill`Feel Envy`)
          .trySkill($skill`Shattering Punch`)
          .abort()
      ),
      limit: { tries: 1 },
    },
    {
      name: "Punk Rock Giant Spit",
      completed: () => have($item`punk rock jacket`),
      do: (): void => {
        CombatLoversLocket.reminisce($monster`Punk Rock Giant`);
      },
      outfit: () => ({
        ...baseOutfit(),
        shirt: $item`Jurassic Parka`,
        modes: { parka: "dilophosaur" },
        familiar: $familiar`Homemade Robot`,
        famequip: $item`Toy Cupid bow`,
      }),
      combat: new CombatStrategy().macro(Macro.trySkill($skill`Spit jurassic acid`).abort()),
      limit: { tries: 1 },
    },
    {
      name: "Beret",
      completed: () => get("_beretBuskingUses", 0) >= 5,
      ready: () => canEquip($item`Great Wolf's beastly trousers`),
      do: (): void => {
        if (!have($item`punk rock jacket`)) {
          throw new Error(
            "You don't have the punk rock jacket, which is required for beret busking!"
          );
        }

        if (!have($item`mesh cap`)) {
          throw new Error("You don't have the mesh cap, which is required for beret busking!");
        }

        if (!have($effect`Hammertime`)) throw new Error("Failed to get Hammertime!");

        unequip($slot`back`);
        unequip($slot`weapon`);
        unequip($slot`off-hand`);
        unequip($slot`acc1`);
        unequip($slot`acc2`);
        unequip($slot`acc3`);

        equip($slot`familiar`, $item`prismatic beret`);

        if (
          get("_beretBuskingUses", 0) === 0 // Cast 1: 820DA
        ) {
          equip($slot`hat`, $item`Apriling band helmet`); // 200DA
          equip($slot`shirt`, $item`Stephen's lab coat`); // 120DA
          equip($slot`pants`, $item`tearaway pants`); // 500DA
        } else if (
          get("_beretBuskingUses", 0) === 1 // Cast 2: 1260DA
        ) {
          equip($slot`hat`, $item`fuzzy earmuffs`); // 260DA
          equip($slot`shirt`, $item`none`); // 160DA
          equip($slot`pants`, $item`troutsers`); // 1000DA
        } else if (
          get("_beretBuskingUses", 0) === 2 // Cast 3: 1975DA
        ) {
          equip($slot`hat`, $item`mesh cap`); // 330DA
          equip($slot`shirt`, $item`punk rock jacket`); // 145DA
          equip($slot`pants`, $item`Great Wolf's beastly trousers`); // 1500DA
        } else if (
          get("_beretBuskingUses", 0) === 3 // Cast 4: 1300DA
        ) {
          equip($slot`hat`, $item`Apriling band helmet`); // 200DA
          equip($slot`shirt`, $item`Jurassic Parka`); // 100DA
          equip($slot`pants`, $item`troutsers`); // 1000DA
        } else if (
          get("_beretBuskingUses", 0) === 4 // Cast 5: 1300DA
        ) {
          equip($slot`hat`, $item`Apriling band helmet`); // 200DA
          equip($slot`shirt`, $item`Jurassic Parka`); // 100DA
          equip($slot`pants`, $item`troutsers`); // 1000DA
        }

        const hatDA =
          getPower(equippedItem($slot`hat`)) * (1 + (have($skill`Tao of the Terrapin`) ? 1 : 0));
        const shirtDA = getPower(equippedItem($slot`shirt`));
        const pantsDA =
          getPower(equippedItem($slot`pants`)) *
          (1 + (have($skill`Tao of the Terrapin`) ? 1 : 0) + (have($effect`Hammertime`) ? 3 : 0));
        print(`Beret Busk: ${get("_beretBuskingUses", 0) + 1}`);
        print(
          `Total: ${
            hatDA + shirtDA + pantsDA
          } - Hat: ${hatDA}, Shirt: ${shirtDA}, Pants: ${pantsDA}`
        );

        const currentBusks = get("_beretBuskingUses", 0);
        visitUrl(`runskillz.php?action=Skillz&whichskill=7565&targetplayer=${myId()}&pwd`);
        set("_beretBuskingUses", currentBusks + 1);
      },
      outfit: {
        familiar: $familiar`Mad Hatrack`,
      },
      limit: { tries: 5 },
    },
    {
      name: "Acquire Taffy",
      completed: () => have($item`pulled blue taffy`, 4) || have($effect`Blue Swayed`),
      prepare: () => {
        burnLibram(250);
        cliExecute("cast rest upside down");
      },
      do: () => {
        burnLibram(250);
      },
      outfit: {
        modifier: `mp, hp, switch left-hand man`,
        back: $item`bat wings`,
      },
      limit: { tries: 11 },
    },
    {
      name: "Taffied Up",
      ready: () => have($item`pulled violet taffy`) || have($item`pulled orange taffy`),
      completed: () => !(have($item`pulled violet taffy`) || have($item`pulled orange taffy`)),
      do: () => {
        //const blueTaffyCount = itemAmount($item`pulled blue taffy`);
        const orangeTaffyCount = itemAmount($item`pulled orange taffy`);
        const violetTaffyCount = itemAmount($item`pulled violet taffy`);
        //use($item`pulled blue taffy`, blueTaffyCount);
        use($item`pulled orange taffy`, orangeTaffyCount);
        use($item`pulled violet taffy`, violetTaffyCount);
      },
      limit: { tries: 1 },
    },
    {
      name: "Sept-ember Mouthwash post beret",
      prepare: () => {
        const effects: Effect[] = [
          $effect`Elemental Saucesphere`,
          $effect`Scarysauce`,
          // eslint-disable-next-line libram/verify-constants
          $effect`Feel Peaceful`,
          $effect`Astral Shell`,
        ];
        effects.forEach((ef) => tryAcquiringEffect(ef));
      },
      completed: () => !have($item`Sept-Ember Censer`) || !have($item`Mmm-brr! brand mouthwash`),
      do: (): void => {
        cliExecute(`maximize ${primeStat} experience percent, switch left-hand man`);

        // Re-maximize cold res after getting bembershoots
        cliExecute(
          "maximize cold res, switch left-hand man, switch Cooler Yeti, switch exotic parrot"
        );

        const result = maximize("cold res", 0, 0, true, true);

        // Find shirt-specific equipment
        const shirt = result.find(
          (action) => action.command.includes("equip") && toSlot(action.item) === $slot`shirt`
        );

        // Calculate totalScore and shirtScore
        const totalScore = result.reduce((sum, item) => sum + item.score, 0);
        const shirtScore = shirt ? shirt.score : 0;

        // Calculate xpGain and shirtSwap
        const xpGain = 7 * totalScore ** 1.7;
        const shirtSwap = 7 * (totalScore - shirtScore) ** 1.7 * 1.25;

        equip($item`troutsers`); // Ensure we have the trousers equipped
        equip($item`prismatic beret`);

        equip($familiar`Shorter-Order Cook`, $item`none`);
        cliExecute("familiar Cooler Yeti");
        cliExecute("equip tiny stillsuiti");
        use($item`Mmm-brr! brand mouthwash`, 2);
        cliExecute("unequip tiny stillsuiti");
        equip($familiar`Shorter-Order Cook`, $item`tiny stillsuit`);
      },
      limit: { tries: 1 },
      outfit: () => ({
        modifier: `10 cold res, 1 ${primeStat} experience percent, 0.2 familiar weight, switch Cooler Yeti, switch exotic parrot, switch left-hand man`,
        modes: { parka: "kachungasaur", retrocape: ["vampire", "hold"] },
        hat: $item`prismatic beret`,
        pants: $item`troutsers`,
      }),
    },

    {
      name: "Cast Prevent Scurvy",
      completed: () => !have($skill`Prevent Scurvy and Sobriety`) || get("_preventScurvy"),
      prepare: () => restoreMp(mpCost($skill`Prevent Scurvy and Sobriety`)),
      do: () => useSkill($skill`Prevent Scurvy and Sobriety`),
      limit: { tries: 1 },
    },

    {
      name: "Buy Oversized Sparkler",
      ready: () => get("hasRange") && myMeat() >= 1000,
      prepare: (): void => {
        sellMiscellaneousItems();
        if (checkPurqoise(250)) autosell($item`porquoise`, 1);
      },
      completed: () => have($item`oversized sparkler`),
      do: () => buy($item`oversized sparkler`, 1),
      limit: { tries: 1 },
    },
    {
      name: "Drink Astral Pilsners",
      ready: () => myLevel() >= 11,
      completed: () =>
        myInebriety() >= inebrietyLimit() ||
        (!have($item`astral six-pack`) && itemAmount($item`astral pilsner`) <= 5),
      prepare: (): void => {
        cliExecute(`maximize ${myPrimestat()} experience percent`);
        tryAcquiringEffect($effect`Ode to Booze`);
      },
      do: (): void => {
        if (have($item`astral six-pack`)) use($item`astral six-pack`, 1);
        if (itemAmount($item`astral pilsner`) > args.astralpils) drink($item`astral pilsner`, 1);
      },
      post: (): void => {
        if (!have($item`astral six-pack`) && itemAmount($item`astral pilsner`) <= args.astralpils)
          uneffect($effect`Ode to Booze`);
      },
      limit: { tries: 6 },
    },

    // {
    //   name: "Driving Recklessly",
    //   after: ["Open Mayday"],
    //   ready: () => args.asdon,
    //   completed: () => have($effect`Driving Recklessly`),
    //   do: (): void => {
    //     fuelUp();
    //     drive($effect`Driving Recklessly`);
    //   },
    //   limit: { tries: 3 },
    // },

    {
      name: "Get Range",
      prepare: (): void => {
        sellMiscellaneousItems();
        if (checkPurqoise(500)) autosell($item`porquoise`, 1);
      },
      completed: () => get("hasRange"),
      do: (): void => {
        if (!have($item`Dramatic™ range`)) {
          buy(1, $item`Dramatic™ range`);
        }
        use(1, $item`Dramatic™ range`);
      },
    },
    {
      name: "Use Reagent Booster",
      completed: () =>
        (!have(reagentBoosterIngredient) && !have(reagentBoosterItem)) ||
        have(reagentBoosterEffect),
      do: (): void => {
        if (!have(reagentBoosterItem)) {
          if (get("reagentSummons") === 0) useSkill($skill`Advanced Saucecrafting`, 1);
          create(reagentBoosterItem, 1);
        }
        ensureEffect(reagentBoosterEffect);
      },
    },
    {
      name: "Use Reagent Balancer",
      ready: () => get("_loveTunnelUsed") || !get("loveTunnelAvailable"),
      completed: () =>
        (!have(reagentBalancerIngredient) && itemAmount(reagentBalancerItem) <= 1) ||
        have(reagentBalancerEffect) ||
        itemAmount(reagentBalancerItem) === 1,
      do: (): void => {
        if (!have(reagentBalancerItem)) {
          if (get("reagentSummons") === 0) useSkill($skill`Advanced Saucecrafting`, 1);
          create(reagentBalancerItem, 1);
        }
        if (itemAmount(reagentBalancerItem) > 1)
          use(reagentBalancerItem, itemAmount(reagentBalancerItem) - 1);
        if (have(reagentBalancerIngredient) && have(reagentBalancerEffect))
          putCloset(itemAmount(reagentBalancerIngredient), reagentBalancerIngredient);
      },
      limit: { tries: 1 },
    },
    {
      name: "Get Totem and Saucepan",
      prepare: () => sellMiscellaneousItems(),
      completed: () => have($item`turtle totem`) && have($item`saucepan`),
      do: (): void => {
        buy(1, $item`chewing gum on a string`);
        use(1, $item`chewing gum on a string`);
      },
      limit: { tries: 50 },
    },

    {
      name: "Acquire Lyle's Buff",
      completed: () => get("_lyleFavored"),
      do: (): void => {
        tryAcquiringEffect($effect`Favored by Lyle`);
        tryAcquiringEffect($effect`Starry-Eyed`);
      },
      limit: { tries: 1 },
    },
    {
      name: "Oliver's Place (Peridot)",
      prepare: (): void => {
        restoreHp(clamp(1000, myMaxhp() / 2, myMaxhp()));
        unbreakableUmbrella();
        restoreMp(50);
        if (SourceTerminal.have()) cliExecute("terminal educate portscan");
      },
      completed: () =>
        get("_speakeasyFreeFights", 0) >= 1 || !get("ownsSpeakeasy") || have($item`imported taffy`),
      do: () => $location`An Unusually Quiet Barroom Brawl`,
      choices: peridotChoice($monster`goblin flapper`),
      combat: new CombatStrategy().macro(
        Macro.trySkill($skill`Feel Envy`)
          .trySkill($skill`Giant Growth`)
          .default()
      ),
      outfit: () => ({
        ...baseOutfit(true, false, $monster`goblin flapper`),
        acc3: $item`Peridot of Peril`,
        familiar: $familiar`Homemade Robot`,
        famequip: $item`Toy Cupid bow`,
      }),
      limit: { tries: 2 },
      post: (): void => {
        burnLibram(500);
        sendAutumnaton();
        sellMiscellaneousItems();
        boomBoxProfit();
      },
    },
    {
      name: "Oliver's Place",
      prepare: (): void => {
        restoreHp(clamp(1000, myMaxhp() / 2, myMaxhp()));
        unbreakableUmbrella();
        restoreMp(50);
      },
      completed: () => get("_speakeasyFreeFights", 0) >= 3 || !get("ownsSpeakeasy"),
      do: $location`An Unusually Quiet Barroom Brawl`,
      combat: new CombatStrategy().macro(Macro.default()),
      outfit: () => ({
        ...baseOutfit(true, false, $monster`goblin flapper`),
        familiar: $familiar`Homemade Robot`,
        famequip: $item`Toy Cupid bow`,
      }),
      limit: { tries: 3 },
      post: (): void => {
        sendAutumnaton();
        sellMiscellaneousItems();
        boomBoxProfit();
      },
    },
  ],
};
