import { useState } from "react";
import { motion } from "framer-motion";
import { FaPlay, FaClock, FaEye } from "react-icons/fa";

// Videos reales de AlliesBar
const videos = [
  {
    id: "1",
    title: "Configure biometric access",
    description: "Step-by-step guide to set up biometric access in AlliesBar.",
    youtubeId: "g4Ne5xdR_5U",
    // Cambia maxresdefault.jpg por hqdefault.jpg o sddefault.jpg
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "Allies Bar",
    date: "1 week ago",
    duration: "0:32",
    featured: true,
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    id: "2",
    title: "How to Register a Bottle",
    description:
      "Learn how to register bottles in the AlliesBar system quickly and efficiently.",
    youtubeId: "g4Ne5xdR_5U",
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "Allies Bar",
    date: "2 weeks ago",
    duration: "2:10",
    gradient: "from-orange-400 to-pink-500",
  },
  {
    id: "3",
    title: "Inventory Management Tips",
    description: "Tips to keep your inventory up to date and organized.",
    youtubeId: "g4Ne5xdR_5U",
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "Allies Bar",
    date: "3 days ago",
    duration: "4:20",
    gradient: "from-purple-500 to-indigo-500",
  },
  {
    id: "4",
    title: "Export Reports Guide",
    description: "Learn how to export your reports in PDF and Excel formats.",
    youtubeId: "g4Ne5xdR_5U",
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "Allies Bar",
    date: "1 week ago",
    duration: "0:32",
    gradient: "from-green-400 to-emerald-500",
  },
  {
    id: "5",
    title: "User Roles and Permissions",
    description: "Understanding user management and access control.",
    youtubeId: "g4Ne5xdR_5U",
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "AlliesBar Team",
    date: "1 week ago",
    duration: "3:30",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    id: "6",
    title: "Stations Setup",
    description: "How to configure and manage multiple stations.",
    youtubeId: "g4Ne5xdR_5U",
    thumbnail: "https://i.ytimg.com/vi/g4Ne5xdR_5U/hqdefault.jpg",
    author: "Allies Bar",
    views: '',
    date: "2 weeks ago",
    duration: "4:00",
    gradient: "from-blue-500 to-purple-500",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 12,
    },
  },
};

export default function TechnicalAssistance() {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const featuredVideo = videos.find((v) => v.featured) || videos[0];
  const secondVideo = videos[1];

  return (
    <div className="min-h-screen bg-navy-700 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Technical Assistance
          </h1>
          <p className="text-gray-300 text-sm sm:text-base">
            Find tutorials and quick help about using AlliesBar. All videos are
            brief and practical.
          </p>
        </motion.header>

        {/* Featured Video Section */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="grid md:grid-cols-2 gap-6">
            {/* Featured Large Card */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
              onClick={() => setSelectedVideo(featuredVideo.youtubeId)}
            >
              {/* Imagen de fondo en lugar de gradiente */}
              <img
                src={featuredVideo.thumbnail}
                alt={featuredVideo.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              
              <div className="relative z-10 p-8 min-h-[320px] flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                    {featuredVideo.title}
                  </h2>
                  <p className="text-white/90 text-sm mb-4">
                    {featuredVideo.description}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">AB</span>
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">
                        {featuredVideo.author}
                      </p>
                      <p className="text-white/70 text-xs">
                        {featuredVideo.date}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <span className="text-white text-xs font-mono">
                      {featuredVideo.duration}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FaPlay className="text-white text-2xl ml-1" />
                </div>
              </div>
            </motion.div>

            {/* Second Featured Card */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
              onClick={() => setSelectedVideo(secondVideo.youtubeId)}
            >
              {/* Imagen de fondo en lugar de gradiente */}
              <img
                src={secondVideo.thumbnail}
                alt={secondVideo.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              
              <div className="relative z-10 p-8 min-h-[320px] flex flex-col justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">
                    {secondVideo.title}
                  </h2>
                  <p className="text-white/90 text-sm mb-4">
                    {secondVideo.description}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">AB</span>
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">
                        {secondVideo.author}
                      </p>
                      <p className="text-white/70 text-xs">{secondVideo.date}</p>
                    </div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                    <span className="text-white text-xs font-mono">
                      {secondVideo.duration}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FaPlay className="text-white text-2xl ml-1" />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Most Watched Section */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <h3 className="text-xl font-bold text-white mb-6">Most Watched</h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {videos.slice(2).map((video) => (
              <motion.div
                key={video.id}
                variants={cardVariants}
                whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
                className="rounded-xl overflow-hidden bg-navy-800 shadow-lg cursor-pointer group"
                onClick={() => setSelectedVideo(video.youtubeId)}
              >
                <div className="relative aspect-video bg-navy-900">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                      <FaPlay className="text-navy-700 text-lg ml-1" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded text-xs text-white font-mono">
                    {video.duration}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold text-sm">
                        AB
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-sm mb-1 line-clamp-2 group-hover:text-amber-400 transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-gray-400 text-xs">{video.author}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center space-x-1">
                      <FaEye className="text-amber-400" />
                      <span>{video.views} views</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FaClock className="text-amber-400" />
                      <span>{video.date}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Video Modal */}
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
              >
                ✕
              </button>
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
                title="Video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
