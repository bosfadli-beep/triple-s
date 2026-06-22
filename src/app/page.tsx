import { supabase } from "@/lib/supabase";

export default async function Home() {
  const { data, error } = await supabase
    .from("academic_years")
    .select("*")
    .limit(5);

  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold mb-4">
        Triple S Connected 🚀
      </h1>

      <pre>
        {JSON.stringify(
          {
            data,
            error,
          },
          null,
          2
        )}
      </pre>
    </main>
  );
}