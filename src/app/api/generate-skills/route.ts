import { NextRequest, NextResponse } from "next/server";
import { SkillItem } from "@/lib/types";
import { saveSkillsForRepo, getHermesCopyCommand } from "@/lib/skills";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const repoName: string = body.repoName;
    const skillPack: SkillItem[] = body.skillPack || [];

    if (!repoName || !Array.isArray(skillPack)) {
      return NextResponse.json(
        { error: "repoName and skillPack are required" },
        { status: 400 }
      );
    }

    const generated = saveSkillsForRepo(repoName, skillPack);
    const copyCommand = getHermesCopyCommand(repoName);

    return NextResponse.json({
      success: true,
      generated,
      copyCommand,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
