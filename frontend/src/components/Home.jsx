function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      {/* Hero */}
      <section className="text-center max-w-xl mx-auto mb-14">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827]">
          Welcome to My Blog<span className="text-[#2563EB]">.</span>
        </h1>
        <p className="mt-3 text-[#4B5563]">
          Thoughts on design, code, and building things on the web.
        </p>
      </section>

      {/* Posts */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <a
            key={post.id}
            href={`/blog/${post.id}`}
            className="rounded-xl border border-gray-200 bg-white p-5 hover:shadow-md transition-shadow"
          >
            <span className="text-xs font-semibold text-[#2563EB] uppercase">
              {post.category}
            </span>
            <h2 className="mt-2 text-lg font-bold text-[#111827]">
              {post.title}
            </h2>
            <p className="mt-2 text-sm text-[#4B5563] line-clamp-2">
              {post.excerpt}
            </p>
            <p className="mt-3 text-xs text-[#4B5563]">
              {post.author} · {post.date}
            </p>
          </a>
        ))}
      </section>
    </div>
  );
}

const posts = [
  {
    id: 1,
    title: "Getting Started with React",
    excerpt: "A beginner-friendly intro to components, props, and state.",
    category: "Engineering",
    author: "Aarav",
    date: "Dec 5, 2026",
  },
  {
    id: 2,
    title: "Design Systems 101",
    excerpt: "Why consistent UI matters and how to build your first one.",
    category: "Design",
    author: "Priya",
    date: "Dec 2, 2026",
  },
  {
    id: 3,
    title: "Writing Better Every Day",
    excerpt: "Simple habits to build a consistent writing practice.",
    category: "Writing",
    author: "Kabir",
    date: "Nov 28, 2026",
  },
];

export { Home };