import { CombatStrategy } from "grimoire-kolmafia";
import {
  cliExecute,
  create,
  Effect,
  faxbot,
  haveEquipped,
  myClass,
  myMaxhp,
  myPrimestat,
  myThrall,
  outfit,
  print,
  restoreHp,
  restoreMp,
  use,
  useSkill,
  visitUrl,
} from "kolmafia";
import {
  $class,
  $effect,
  $effects,
  $familiar,
  $item,
  $location,
  $monster,
  $skill,
  $stat,
  $thrall,
  clamp,
  CombatLoversLocket,
  CommunityService,
  get,
  have,
} from "libram";
import Macro, { haveFreeBanish } from "../combat";
import { sugarItemsAboutToBreak } from "../engine/outfit";
import { Quest } from "../engine/task";
import {
  checkLocketAvailable,
  checkTurnSave,
  checkValue,
  logTestSetup,
  shrugAT,
  tryAcquiringEffect,
  wishFor,
} from "../lib";
import { args } from "../args";

const canesword = have($item`candy cane sword cane`);
const stickknife = () =>
  have($item`Stick-Knife of Loathing`) &&
  (myPrimestat() === $stat`Muscle` || myClass() === $class`Pastamancer`);

export const WeaponDamageQuest: Quest = {
  name: "Weapon Damage",
  completed: () => CommunityService.WeaponDamage.isDone(),
  tasks: [
    {
      name: "Stand-Alone Carol Ghost Buff",
      prepare: (): void => {
        restoreHp(clamp(1000, myMaxhp() / 2, myMaxhp()));
        restoreMp(50);
      },
      completed: () =>
        !have($familiar`Ghost of Crimbo Carols`) ||
        !haveFreeBanish() ||
        $effects`Do You Crush What I Crush?, Holiday Yoked, Let It Snow/Boil/Stink/Frighten/Grease, All I Want For Crimbo Is Stuff, Crimbo Wrapping`.some(
          (ef) => have(ef)
        ),
      do: $location`The Dire Warren`,
      combat: new CombatStrategy().macro(Macro.banish().abort()),
      outfit: {
        offhand: $item`latte lovers member's mug`,
        acc1: $item`Kremlin's Greatest Briefcase`,
        acc2: $item`Lil' Doctor™ bag`,
        familiar: $familiar`Ghost of Crimbo Carols`,
        famequip: $item.none,
      },
      limit: { tries: 1 },
    },
    {
      name: "Glob of Melted Wax",
      completed: () => !have($item`glob of melted wax`) || have($item`wax hand`),
      do: (): void => {
        create($item`wax hand`, 1);
        visitUrl("main.php");
      },
      limit: { tries: 1 },
    },
    {
      name: "Ungulith Shower",
      completed: () => have($item`corrupted marrow`) || have($effect`Cowrruption`),
      do: (): void => {
        const monsterCow =
          myClass().toString() === "Seal Clubber" &&
          CombatLoversLocket.unlockedLocketMonsters().includes($monster`furious cow`)
            ? $monster`furious cow`
            : $monster`ungulith`;
        if (checkLocketAvailable() >= 2) {
          CombatLoversLocket.reminisce(monsterCow);
        } else {
          cliExecute("chat");
          if (have($item`photocopied monster`) && get("photocopyMonster") !== monsterCow) {
            cliExecute("fax send");
          }
          if (
            (have($item`photocopied monster`) || faxbot(monsterCow)) &&
            get("photocopyMonster") === monsterCow
          ) {
            use($item`photocopied monster`);
          }
        }
      },
      outfit: () => ({
        weapon: $item`Fourth of May Cosplay Saber`,
        familiar:
          $effects`Do You Crush What I Crush?, Holiday Yoked, Let It Snow/Boil/Stink/Frighten/Grease, All I Want For Crimbo Is Stuff, Crimbo Wrapping`.some(
            (ef) => have(ef)
          )
            ? $familiar`Ghost of Crimbo Carols`
            : $familiar`Cookbookbat`,
        avoid: sugarItemsAboutToBreak(),
        famequip: $item.none,
      }),
      choices: { 1387: 3 },
      combat: new CombatStrategy().macro(
        Macro.trySkill($skill`Meteor Shower`)
          .trySkill($skill`Use the Force`)
          .trySkill($skill`Feel Envy`)
          .abort()
      ),
      limit: { tries: 2 },
    },
    {
      name: "Stick-Knife Trick",
      ready: () =>
        args.stickknifeoutfit !== "" &&
        myClass() === $class`Pastamancer` &&
        have($item`Stick-Knife of Loathing`) &&
        (have($skill`Bind Undead Elbow Macaroni`) || myThrall() === $thrall`Undead Elbow Macaroni`),
      completed: () => haveEquipped($item`Stick-Knife of Loathing`),
      do: (): void => {
        if (myThrall() !== $thrall`Undead Elbow Macaroni`)
          useSkill($skill`Bind Undead Elbow Macaroni`);
        outfit(args.stickknifeoutfit);
      },
      limit: { tries: 1 },
    },
    {
      name: "Test",
      prepare: (): void => {
        shrugAT();
        const usefulEffects: Effect[] = [
          $effect`Billiards Belligerence`,
          $effect`Bow-Legged Swagger`,
          $effect`Carol of the Bulls`,
          $effect`Cowrruption`,
          $effect`Destructive Resolve`,
          $effect`Disdain of the War Snapper`,
          $effect`Faboooo`,
          $effect`Feeling Punchy`,
          $effect`Frenzied, Bloody`,
          $effect`Grumpy and Ornery`,
          $effect`Imported Strength`,
          $effect`Jackasses' Symphony of Destruction`,
          $effect`Lack of Body-Building`,
          $effect`Pronounced Potency`,
          $effect`Rage of the Reindeer`,
          $effect`Seeing Red`,
          $effect`Scowl of the Auk`,
          $effect`Song of the North`,
          $effect`Tenacity of the Snapper`,
          $effect`The Power of LOV`,
          $effect`Wasabi With You`,
          // $effect`Weapon of Mass Destruction`,
        ];
        usefulEffects.forEach((ef) => tryAcquiringEffect(ef, true));

        if (
          get("yourFavoriteBirdMods").includes("Weapon Damage Percent") &&
          checkValue(
            "Favorite Bird",
            Math.min(4, Math.max(0, CommunityService.WeaponDamage.actualCost()))
          )
        )
          useSkill($skill`Visit your Favorite Bird`);

        // check to see if we have these effects
        $effects`Spit Upon, Pyramid Power, Outer Wolf™`.forEach((ef) => {
          if (
            checkValue(
              $item`pocket wish`,
              checkTurnSave("WeaponDamage", ef) + CommunityService.SpellDamage.turnsSavedBy(ef)
            )
          )
            wishFor(ef);
        });
      },
      completed: () => CommunityService.WeaponDamage.isDone(),
      do: (): void => {
        const maxTurns = args.weaponlimit;
        const testTurns = CommunityService.WeaponDamage.actualCost();
        if (testTurns > maxTurns) {
          print(`Expected to take ${testTurns}, which is more than ${maxTurns}.`, "red");
          print("Either there was a bug, or you are under-prepared for this test", "red");
          print("Manually complete the test if you think this is fine.", "red");
          print("You may also increase the turn limit in the relay", "red");
        }
        CommunityService.WeaponDamage.run(
          () => logTestSetup(CommunityService.WeaponDamage),
          maxTurns
        );
      },
      outfit: {
        weapon: canesword ? $item`candy cane sword cane` : undefined,
        offhand: stickknife() ? $item`Stick-Knife of Loathing` : undefined,
        modifier: "weapon dmg, weapon dmg percent, switch disembodied hand, -switch left-hand man",
      },
      post: () => shrugAT(),
      limit: { tries: 1 },
    },
  ],
};
