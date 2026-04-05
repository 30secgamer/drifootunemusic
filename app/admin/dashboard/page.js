"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminDashboard() {
  const router = useRouter();
  const [artists, setArtists] = useState([]);
  const [media, setMedia] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showArtistModal, setShowArtistModal] = useState(false);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showShowModal, setShowShowModal] = useState(false);

  const [artistForm, setArtistForm] = useState({ name: "", instrument: "", image: null, desc: "" });
  const [mediaForm, setMediaForm] = useState({ type: "image", file: null, title: "", desc: "" });
  const [showForm, setShowForm] = useState({ title: "", date: "", desc: "", poster: null });

  // Fetch all data on mount
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) router.push("/admin");
    fetchArtists();
    fetchMedia();
    fetchShows();
  }, [router]);

  // FETCH FUNCTIONS
  const fetchArtists = async () => {
    try {
      const res = await fetch("/api/artists");
      if (res.ok) setArtists(await res.json());
    } catch (err) {
      console.error("Failed to fetch artists:", err);
    }
  };

  const fetchMedia = async () => {
    try {
      const res = await fetch("/api/media");
      if (res.ok) setMedia(await res.json());
    } catch (err) {
      console.error("Failed to fetch media:", err);
    }
  };

  const fetchShows = async () => {
    try {
      const res = await fetch("/api/shows");
      if (res.ok) setShows(await res.json());
    } catch (err) {
      console.error("Failed to fetch shows:", err);
    }
  };

  // ADD ARTIST
  const handleAddArtist = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", artistForm.name);
      formData.append("instrument", artistForm.instrument);
      formData.append("desc", artistForm.desc);
      formData.append("image", artistForm.image);

      const res = await fetch("/api/artists", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        const newArtist = {
          _id: data.artistId,
          name: artistForm.name,
          instrument: artistForm.instrument,
          desc: artistForm.desc,
          image: data.image,
        };
        setArtists([newArtist, ...artists]);
        setArtistForm({ name: "", instrument: "", image: null, desc: "" });
        setShowArtistModal(false);
      } else console.error("Failed to add artist");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ADD MEDIA
  const handleAddMedia = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("type", mediaForm.type);
      formData.append("title", mediaForm.title);
      formData.append("desc", mediaForm.desc);
      formData.append("file", mediaForm.file);

      const res = await fetch("/api/media", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        const newMedia = {
          _id: data.mediaId,
          type: mediaForm.type,
          title: mediaForm.title,
          desc: mediaForm.desc,
          src: data.url,
        };
        setMedia([newMedia, ...media]);
        setMediaForm({ type: "image", file: null, title: "", desc: "" });
        setShowMediaModal(false);
      } else console.error("Failed to add media");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ADD SHOW
  // DELETE ARTIST
const handleDeleteArtist = async (id) => {
  if (!confirm("Delete this artist?")) return;

  const res = await fetch(`/api/artists/${id}`, { method: "DELETE" });
  if (res.ok) {
    setArtists(artists.filter((a) => a._id !== id));
  }
};

// DELETE MEDIA
const handleDeleteMedia = async (id) => {
  if (!confirm("Delete this media?")) return;

  const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
  if (res.ok) {
    setMedia(media.filter((m) => m._id !== id));
  }
};

// DELETE SHOW
const handleDeleteShow = async (id) => {
  if (!confirm("Delete this show?")) return;

  const res = await fetch(`/api/shows/${id}`, { method: "DELETE" });
  if (res.ok) {
    setShows(shows.filter((s) => s._id !== id));
  }
};
 const handleAddShow = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    const formData = new FormData();
    formData.append("title", showForm.title);
    formData.append("date", showForm.date);
    formData.append("time", showForm.time); // Added time
    formData.append("desc", showForm.desc);
    formData.append("poster", showForm.poster);

    const res = await fetch("/api/shows", { method: "POST", body: formData });
    if (res.ok) {
      const data = await res.json();
      const newShow = {
        _id: data.showId,
        title: showForm.title,
        date: showForm.date,
        time: showForm.time, // store time
        desc: showForm.desc,
        poster: data.poster,
      };
      setShows([newShow, ...shows]);
      setShowForm({ title: "", date: "", time: "", desc: "", poster: null });
      setShowShowModal(false);
    } else console.error("Failed to add show");
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-gray-900 text-white px-4 sm:px-6 lg:px-10 py-4">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-gray-900 py-4 mb-6 border-b border-gray-700">
       <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-amber-400">Admin Dashboard</h1>
      </header>

      {/* ARTISTS SECTION */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Artists</h2>
          <button
            onClick={() => setShowArtistModal(true)}
            className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold rounded-lg shadow-md transition"
          >
            + Add Artist
            
          </button>
        </div>
        {artists.length > 0 && (
          <div className="grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {artists.map((artist) => (
              <motion.div
                key={artist._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
               whileHover={{ scale: 1.05 }}
transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700"
              >
                <div className="h-40 sm:h-44 md:h-48 w-full overflow-hidden rounded-t-xl">
                  <img src={artist.image} alt={artist.name} className="w-full h-full object-cover object-center" />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-amber-400">{artist.name}</h3>
                  <p className="text-sm text-gray-300">{artist.instrument}</p>
                  <p className="mt-2 text-gray-400 text-xs">{artist.desc}</p>
                </div>
                <button
  onClick={() => handleDeleteArtist(artist._id)}
  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 p-2 rounded-full"
>
  🗑️
</button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* MEDIA SECTION */}
      
      <section className="mb-12">
        
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Media</h2>
          <button
            onClick={() => setShowMediaModal(true)}
            className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold rounded-lg shadow-md transition"
          >
            + Add Media
            
            
          </button>
          
        </div>
        
        {media.length > 0 && (
          <div className="grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {media.map((item) => (
              <motion.div
                key={item._id}
                whileHover={{ scale: 1.05 }}
                className="relative cursor-pointer overflow-hidden rounded-xl shadow-lg border border-gray-700"
                
                
              >
                {item.type === "image" ? (
                  <img src={item.src} alt={item.title} className="w-full h-64 object-cover transition-transform duration-300" />
                ) : (
                  <video src={item.src} className="w-full h-64 object-cover transition-transform duration-300" muted playsInline />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center text-center transition-opacity duration-300">
                  <p className="text-white font-semibold px-2">{item.title}</p>
                  
                </div>
                
                <button
  onClick={() => handleDeleteMedia(item._id)}
  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 p-2 rounded-full z-10"
>
  🗑️
</button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* SHOWS SECTION */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Upcoming Shows</h2>
          <button
            onClick={() => setShowShowModal(true)}
            className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold rounded-lg shadow-md transition"
          >
            + Add Show
          </button>
        </div>
        {shows.length > 0 && (
          <div className="grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {shows.map((show) => (
              <motion.div
                key={show._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700"
              >
                <div className="h-40 sm:h-44 md:h-48 w-full overflow-hidden rounded-t-xl">
                  <img src={show.poster} alt={show.title} className="w-full h-full object-cover object-center" />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-amber-400">{show.title}</h3>
                 <p className="text-sm text-gray-300">
  {new Date(show.date).toLocaleDateString()} | {show.time}
</p>
                  <p className="mt-2 text-gray-400 text-xs">{show.desc}</p>
                </div>
                <button
  onClick={() => handleDeleteShow(show._id)}
  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 p-2 rounded-full"
>
  🗑️
</button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* MODALS */}
      {/* ARTIST MODAL */}
      <AnimatePresence>
        {showArtistModal && (
          <ModalWrapper onClose={() => setShowArtistModal(false)}>
            <h2 className="text-2xl font-bold text-amber-400 mb-4 text-center">Add Artist</h2>
            <ArtistForm
              form={artistForm}
              setForm={setArtistForm}
              loading={loading}
              onSubmit={handleAddArtist}
              onCancel={() => setShowArtistModal(false)}
            />
          </ModalWrapper>
        )}
      </AnimatePresence>

      {/* MEDIA MODAL */}
      <AnimatePresence>
        {showMediaModal && (
          <ModalWrapper onClose={() => setShowMediaModal(false)}>
            <h2 className="text-2xl font-bold text-amber-400 mb-4 text-center">Add Media</h2>
            <MediaForm
              form={mediaForm}
              setForm={setMediaForm}
              loading={loading}
              onSubmit={handleAddMedia}
              onCancel={() => setShowMediaModal(false)}
            />
          </ModalWrapper>
        )}
      </AnimatePresence>

      {/* SHOW MODAL */}
      <AnimatePresence>
        {showShowModal && (
          <ModalWrapper onClose={() => setShowShowModal(false)}>
            <h2 className="text-2xl font-bold text-amber-400 mb-4 text-center">Add Upcoming Show</h2>
            <ShowForm
              form={showForm}
              setForm={setShowForm}
              loading={loading}
              onSubmit={handleAddShow}
              onCancel={() => setShowShowModal(false)}
            />
          </ModalWrapper>
        )}
      </AnimatePresence>
    </div>
  );
}

// ===== MODAL WRAPPER COMPONENT =====
function ModalWrapper({ children, onClose }) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-gray-900 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-amber-400"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// ===== FORM COMPONENTS =====
function ArtistForm({ form, setForm, loading, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="text" placeholder="Artist Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600" required />
      <input type="text" placeholder="Instrument" value={form.instrument} onChange={(e) => setForm({ ...form, instrument: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600" required />
      <textarea placeholder="Description" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600" required />
      <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} className="w-full text-gray-300" required />
      <FormButtons loading={loading} onCancel={onCancel} />
    </form>
  );
}

function MediaForm({ form, setForm, loading, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600 text-white" required>
        <option value="image">Image</option>
        <option value="video">Video</option>
      </select>
      <input type="file" accept="image/*,video/*" onChange={(e) => setForm({ ...form, file: e.target.files[0] })} className="w-full text-gray-300" required />
      <input type="text" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600" required />
      <textarea placeholder="Description" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600" required />
      <FormButtons loading={loading} onCancel={onCancel} />
    </form>
  );
}
// ===== UPDATED SHOW FORM =====
function ShowForm({ form, setForm, loading, onSubmit, onCancel }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        type="text"
        placeholder="Show Title"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600"
        required
      />
      <input
        type="date"
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
        className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600"
        required
      />
      <input
        type="time"
        value={form.time || ""}
        onChange={(e) => setForm({ ...form, time: e.target.value })}
        className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600"
        required
      />
      <textarea
        placeholder="Description"
        value={form.desc}
        onChange={(e) => setForm({ ...form, desc: e.target.value })}
        className="w-full px-4 py-2 rounded bg-gray-800 border border-gray-600"
        required
      />
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setForm({ ...form, poster: e.target.files[0] })}
        className="w-full text-gray-300"
        required
      />
      <FormButtons loading={loading} onCancel={onCancel} />
    </form>
  );
}

// ===== FORM BUTTONS =====
function FormButtons({ loading, onCancel }) {
  return (
    <div className="flex justify-end items-center mt-4 gap-3">
      <button type="submit" disabled={loading} className="px-6 py-2 bg-amber-400 hover:bg-amber-500 text-gray-900 font-semibold rounded-lg shadow transition">
        {loading ? "Adding..." : "Add"}
      </button>
      <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg">
        Cancel
      </button>
    </div>
  );
}