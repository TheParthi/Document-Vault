import React, { useState } from "react";
import { motion } from "framer-motion";

function DocumentUploadForm({ onUpload }) {
 const [title, setTitle] = useState("");
 const [category, setCategory] = useState("");

 const handleSubmit = (e) => {
  e.preventDefault();
  if (onUpload) {
   onUpload({ documentTitle: title, category });
  }
  setTitle("");
  setCategory("");
 };

 return (
  <motion.form
   onSubmit={handleSubmit}
   className="bg-white rounded-xl shadow-lg p-6 space-y-4"
   whileHover={{ scale: 1.01 }}
  >
   <input
    type="text"
    placeholder="Document Title"
    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
    value={title}
    onChange={(e) => setTitle(e.target.value)}
   />
   <input
    type="text"
    placeholder="Category"
    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
    value={category}
    onChange={(e) => setCategory(e.target.value)}
   />
   <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
    Upload
   </button>
  </motion.form>
 );
}

export default DocumentUploadForm;

