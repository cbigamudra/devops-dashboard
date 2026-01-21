import { Suspense } from 'react';

async function getRepos() {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: `{ viewer { repositories(last: 8, orderBy: {field: UPDATED_AT, direction: DESC}) { nodes { 
        name url stargazerCount 
        languages(first: 1) { nodes { name color } }
        object(expression: "main") { ... on Commit { statusCheckRollup { state } } }
      } } } }`
    }),
    next: { revalidate: 60 } 
  });
  const json = await res.json();
  return json.data?.viewer?.repositories?.nodes || [];
}

export default async function Page() {
  const repos = await getRepos();

  return (
    <main className="min-h-screen bg-black text-green-500 font-mono p-4 md:p-12">
      <div className="max-w-5xl mx-auto border border-green-900 bg-zinc-950 p-6 shadow-[0_0_20px_rgba(0,50,0,0.5)]">
        <header className="border-b border-green-900 pb-4 mb-8 flex justify-between items-center">
          <h1 className="text-xl tracking-tighter uppercase font-bold tracking-widest">
            {">"} DEVOPS_MONITOR_V1.0
          </h1>
          <span className="text-xs bg-green-900 text-green-100 px-2 py-1 uppercase animate-pulse">System_Active</span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {repos.map((repo: any) => (
            <div key={repo.name} className="border border-green-900/50 p-4 hover:bg-green-950/20 transition-colors group">
              <div className="flex justify-between items-start">
                <a href={repo.url} target="_blank" className="text-lg hover:underline decoration-dotted">{repo.name}</a>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  repo.object?.statusCheckRollup?.state === 'SUCCESS' ? 'bg-green-700 text-white' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {repo.object?.statusCheckRollup?.state || 'OFFLINE'}
                </span>
              </div>
              <div className="mt-4 text-xs text-green-700 flex gap-4">
                <span>LANG: {repo.languages.nodes[0]?.name || 'PLAIN_TEXT'}</span>
                <span>STARS: {repo.stargazerCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
