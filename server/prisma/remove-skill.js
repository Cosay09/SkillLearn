import { prisma } from "../src/lib/prisma.js";

const name = process.argv[2];
if (!name) {
  console.log('Usage: node prisma/remove-skill.js "<skill name>"');
  process.exit(1);
}

async function main() {
  const skill = await prisma.skill.findUnique({ where: { name } });
  if (!skill) throw new Error(`No skill named "${name}"`);

  // Stops with an error if the skill is already used in a request or session
  await prisma.$transaction([
    prisma.userSkill.deleteMany({ where: { skillId: skill.id } }),
    prisma.skill.delete({ where: { id: skill.id } }),
  ]);
  console.log(`Removed "${name}" and its links to students.`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
