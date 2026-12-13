// Fills an empty database with the starter English course: pnpm db:seed
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const course = [
  {
    description: "Люди и приветствия",
    lessons: {
      Люди: [
        { en: "the man", ru: "мужчина", imageSrc: "/man.svg" },
        { en: "the woman", ru: "женщина", imageSrc: "/woman.svg" },
        { en: "the boy", ru: "мальчик", imageSrc: "/boy.svg" },
        { en: "the girl", ru: "девочка", imageSrc: "/girl.svg" },
        { en: "the robot", ru: "робот", imageSrc: "/robot.svg" },
        { en: "the zombie", ru: "зомби", imageSrc: "/zombie.svg" },
      ],
      Приветствия:
        "hello - привет\ngoodbye - до свидания\ngood morning - доброе утро\ngood night - спокойной ночи\nthank you - спасибо\nplease - пожалуйста",
      Семья:
        "mother - мама\nfather - папа\nsister - сестра\nbrother - брат\nfriend - друг\nfamily - семья",
    },
  },
  {
    description: "Еда и напитки",
    lessons: {
      Еда: "bread - хлеб\ncheese - сыр\napple - яблоко\negg - яйцо\nmeat - мясо\nsoup - суп",
      Напитки:
        "water - вода\nmilk - молоко\ntea - чай\ncoffee - кофе\njuice - сок",
      "В кафе":
        "breakfast - завтрак\nlunch - обед\ndinner - ужин\nmenu - меню\nbill - счёт\ndelicious - вкусный",
    },
  },
  {
    description: "Мир вокруг",
    lessons: {
      Цвета:
        "red - красный\nblue - синий\ngreen - зелёный\nyellow - жёлтый\nblack - чёрный\nwhite - белый",
      Животные:
        "cat - кошка\ndog - собака\nbird - птица\nfish - рыба\nhorse - лошадь\ncow - корова",
      Числа:
        "one - один\ntwo - два\nthree - три\nfour - четыре\nfive - пять\nsix - шесть",
    },
  },
];

const main = async () => {
  // Imported here, after dotenv, because the db module reads DATABASE_URL on load.
  const { default: db } = await import("@/db/drizzle");
  const schema = await import("@/db/schema");
  const { insertLesson } = await import("@/db/lessons");
  const { parseWords } = await import("@/lib/words");

  if ((await db.select().from(schema.courses)).length > 0)
    throw new Error("The database already has a course: refusing to seed.");

  const [created] = await db
    .insert(schema.courses)
    .values({ title: "Английский", imageSrc: "/gb.svg" })
    .returning();

  for (const [i, unit] of course.entries()) {
    const [createdUnit] = await db
      .insert(schema.units)
      .values({
        courseId: created.id,
        title: `Раздел ${i + 1}`,
        description: unit.description,
        order: i + 1,
      })
      .returning();

    for (const [j, [title, words]] of Object.entries(unit.lessons).entries())
      await insertLesson({
        unitId: createdUnit.id,
        title,
        order: j + 1,
        words: typeof words === "string" ? parseWords(words) : words,
      });
  }

  console.log("Database seeded successfully");
};

void main();
