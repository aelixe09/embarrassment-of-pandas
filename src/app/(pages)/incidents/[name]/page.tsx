import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Report } from "@/components/report/Report";
import { Aim } from "@/components/toys/Aim";
import { Feast } from "@/components/toys/Feast";
import { Jump } from "@/components/toys/Jump";
import { Stack } from "@/components/toys/Stack";
import { Voices } from "@/components/toys/Voices";
import { Weather } from "@/components/toys/Weather";
import { INCIDENTS } from "@/lib/incidents";
import { AIM, FEAST, JUMP, NAP, PERCHES, SHEEP, THINGS, WEATHER } from "@/panda/toys";

type Props = { params: Promise<{ name: string }> };

/** Only these exist. */
export const dynamicParams = false;
export const generateStaticParams = () => INCIDENTS.map(({ name }) => ({ name }));

const TOYS: Record<string, ReactNode> = {
  dumpling: <Feast art={FEAST} />,
  noodle: <Aim art={AIM} />,
  mochi: <Stack art={NAP} things={THINGS} perches={PERCHES} />,
  biscuit: <Weather art={WEATHER} />,
  bean: <Voices sheep={SHEEP} />,
  tofu: <Jump art={JUMP} />,
};

const find = async ({ params }: Props) => {
  const { name } = await params;
  return INCIDENTS.find((incident) => incident.name === name) ?? notFound();
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, fact } = await find(props);
  return { title, description: fact };
}

export default async function IncidentPage(props: Props) {
  const incident = await find(props);
  return (
    <Report incident={incident} wide={incident.name === "tofu"}>
      {TOYS[incident.name]}
    </Report>
  );
}
