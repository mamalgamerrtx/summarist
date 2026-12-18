"use client";

import { useEffect, useState, type ReactNode } from "react";

const firstHeadings = [
  "Enhance your knowledge",
  "Achieve greater success",
  "Improve your health",
  "Develop better parenting skills",
  "Increase happiness",
  "Be the best version of yourself!",
];

const secondHeadings = [
  "Expand your learning",
  "Accomplish your goals",
  "Strengthen your vitality",
  "Become a better caregiver",
  "Improve your mood",
  "Maximize your abilities",
];

const firstData: { number: string; title: ReactNode }[] = [
  {
    number: "93%",
    title: (
      <>
        of Summarist members <b>significantly increase</b> reading frequency.
      </>
    ),
  },
  {
    number: "96%",
    title: (
      <>
        of Summarist members <b>establish better</b> habits.
      </>
    ),
  },
  {
    number: "90%",
    title: (
      <>
        have made <b>significant positive</b> change to their lives.
      </>
    ),
  },
];

const secondData: { number: string; title: ReactNode }[] = [
  {
    number: "91%",
    title: (
      <>
        of Summarist members <b>report feeling more productive</b> after
        incorporating the service into their daily routine.
      </>
    ),
  },
  {
    number: "94%",
    title: (
      <>
        of Summarist members have <b>noticed an improvement</b> in their overall
        comprehension and retention of information.
      </>
    ),
  },
  {
    number: "88%",
    title: (
      <>
        of Summarist members <b>feel more informed</b> about current events and
        industry trends since using the platform.
      </>
    ),
  },
];

const INTERVAL_MS = 2000;

function Headings({
  headings,
  activeIndex,
  className,
}: {
  headings: string[];
  activeIndex: number;
  className: string;
}) {
  return (
    <div className={className}>
      {headings.map((heading, i) => (
        <div
          key={heading}
          className={`statistics__heading${
            i === activeIndex ? " statistics__heading--active" : ""
          }`}
        >
          {heading}
        </div>
      ))}
    </div>
  );
}

function Details({
  data,
  className,
}: {
  data: { number: string; title: ReactNode }[];
  className: string;
}) {
  return (
    <div className={className}>
      {data.map((item) => (
        <div className="statistics__data" key={item.number}>
          <div className="statistics__data--number">{item.number}</div>
          <div className="statistics__data--title">{item.title}</div>
        </div>
      ))}
    </div>
  );
}

export default function Statistics() {
  // The highlighted heading cycles through each column every INTERVAL_MS.
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % firstHeadings.length);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <div className="statistics__wrapper">
        <Headings
          headings={firstHeadings}
          activeIndex={activeIndex}
          className="statistics__content--header"
        />
        <Details data={firstData} className="statistics__content--details" />
      </div>
      <div className="statistics__wrapper">
        <Details
          data={secondData}
          className="statistics__content--details statistics__content--details-second"
        />
        <Headings
          headings={secondHeadings}
          activeIndex={activeIndex}
          className="statistics__content--header statistics__content--header-second"
        />
      </div>
    </>
  );
}
