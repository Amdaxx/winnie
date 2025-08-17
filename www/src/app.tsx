import Footer from "./components/footer.js";
import classNames from "classnames";
import { useEffect, useState } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [search, setSearch] = useState("");
  const [coverURL, setCoverURL] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");

  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    if (!debouncedSearch) {
      setCoverURL(null);
      return;
    }
    fetch(`http://localhost:3000/api/search?q=${debouncedSearch}`)
      .then((res) => res.json())
      .then((book) => {
        if (book?.cover_i) {
          setCoverURL(`https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`);
        } else {
          setCoverURL(null);
        }
      })
      .catch(() => setCoverURL(null));
  }, [debouncedSearch]);

  useEffect(() => {
    if (isModalOpen) document.body.classList.add("overflow-hidden");
    else document.body.classList.remove("overflow-hidden");
  }, [isModalOpen]);

  function handleSubmit() {
    if (!title.trim() || !author.trim()) {
      alert("Please fill in both title and author.");
      return;
    }
    fetch("http://localhost:3000/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author }),
    })
      .then((res) => {
        if (!res.ok) {
          return res.json().then((data) => {
            throw new Error(data.error || "Request failed");
          });
        }
        return res.json();
      })
      .then(() => {
        alert("Book request submitted!");
        setTitle("");
        setAuthor("");
        setIsModalOpen(false);
      })
      .catch((err) => {
        alert(err.message);
      });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-neutral-100 shadow-xs border-b border-neutral-300">
        <div className="w-full flex justify-between items-center px-4 sm:px-6 h-14 max-w-7xl mx-auto">
          <a href="/">
            <LazyLoadImage src="/winnie-logo.svg" alt="Winnie logo" className="h-8 w-8" />
          </a>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-neutral-900 px-3 py-1.5 text-white font-semibold border border-neutral-950 rounded shadow-xs hover:bg-neutral-800"
          >
            Request
          </button>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        <div
          className="aspect-video relative flex items-end justify-center max-h-48 px-4 w-full"
          style={{
            backgroundImage: "url(/wallpaper.webp)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div
            className={classNames(
              "bg-white items-center z-10 px-3.5 gap-2 transition flex max-w-md overflow-hidden border border-neutral-300 rounded shadow-xs h-12 w-full mb-4",
              {
                "ring-neutral-800 ring-2 border-transparent": isSearchFocused,
              },
            )}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-5 w-5 text-neutral-500"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              placeholder="Search for a book title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="flex-1 outline-none text-neutral-800 font-medium bg-transparent placeholder:text-neutral-500"
            />
          </div>
        </div>
        <div className="flex-1 py-8 px-4">
          <div className="rounded-md shadow-md bg-neutral-200 aspect-[3/4] max-w-sm mx-auto overflow-hidden">
            {coverURL && (
              <LazyLoadImage
                src={coverURL}
                alt="Book cover"
                className="w-full h-full object-cover object-center"
              />
            )}
          </div>
        </div>
      </main>
      <Footer />
      {isModalOpen && (
        <div className="fixed top-0 left-0 right-0 bottom-0 flex justify-center items-center flex-col p-4 backdrop-blur z-20">
          <div className="bg-white max-w-md border w-full border-neutral-300 rounded shadow-xs relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-neutral-500 hover:text-neutral-800"
            >
              ✕
            </button>
            <div className="border-b border-stone-300 p-4">
              <h1 className="text-neutral-950 font-medium text-xl">
                Request a book cover
              </h1>
              <p className="mt-1 text-sm">
                Can't find a book cover? You can request it here and we will add
                it to the OpenLibrary API.
              </p>
            </div>
            <div className="p-4 space-y-3">
              <input
                type="text"
                placeholder="Book title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Author name"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full border rounded px-3 py-2 text-sm"
              />
              <button
                onClick={handleSubmit}
                className="bg-neutral-900 text-white px-4 py-2 rounded hover:bg-neutral-800 w-full"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
