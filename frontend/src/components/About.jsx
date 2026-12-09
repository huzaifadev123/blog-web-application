import { Link } from "react-router";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";

function About() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <section className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#2563EB]">
          About us
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold leading-tight text-[#111827]">
          A simple place to share ideas and stories.
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-8 text-[#4B5563]">
          My Blog is a clean space for curious people to publish, read, and
          discuss practical thoughts on design, technology, and everyday
          creativity.
        </p>
        <Link
          to="/blog"
          className="inline-block mt-7 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1d4ed8]"
        >
          Explore the blog
        </Link>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <EditOutlinedIcon className="text-[#2563EB]" />
          <h2 className="mt-4 text-lg font-bold text-[#111827]">Write freely</h2>
          <p className="mt-2 text-sm leading-6 text-[#4B5563]">
            Share useful lessons, personal stories, and ideas worth exploring.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <GroupsOutlinedIcon className="text-[#2563EB]" />
          <h2 className="mt-4 text-lg font-bold text-[#111827]">Build community</h2>
          <p className="mt-2 text-sm leading-6 text-[#4B5563]">
            Join thoughtful conversations and learn from other perspectives.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <FavoriteBorderOutlinedIcon className="text-[#2563EB]" />
          <h2 className="mt-4 text-lg font-bold text-[#111827]">Stay useful</h2>
          <p className="mt-2 text-sm leading-6 text-[#4B5563]">
            Keep the experience focused, friendly, and accessible for everyone.
          </p>
        </div>
      </section>
    </div>
  );
}

export { About };