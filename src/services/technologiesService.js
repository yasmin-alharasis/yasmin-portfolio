
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "@/firebase";

const getVisibleTechnologies = async () => {
  const q = query(
    collection(db, "technologies"),
    where("visible", "==", true),
    orderBy("order", "asc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

const groupTechnologies = (technologies) => {
  const getType = (item) =>
    (item.type || "").trim().toLowerCase();

  const groups = [
    {
      title: "Frontend",
      types: ["frontend"],
    },
    {
      title: "Backend",
      types: ["backend"],
    },
    {
      title: "Database",
      types: ["database"],
    },
  ];

  const result = groups.map((group) => ({
    title: group.title,
    items: technologies.filter((item) =>
      group.types.includes(getType(item))
    ),
  }));

  const knownTypes = groups.flatMap((group) => group.types);

  const others = technologies.filter(
    (item) => !knownTypes.includes(getType(item))
  );

  result.push({
    title: "Others",
    items: others,
  });

  return result.filter((group) => group.items.length > 0);
};

export const getTechnologies = async () => {
  try {
    const technologies = await getVisibleTechnologies();

    return groupTechnologies(technologies);
  } catch (error) {
    console.error("Error fetching technologies:", error);
    throw error;
  }
};
