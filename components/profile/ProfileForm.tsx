"use client";

import { useState } from "react";
import Image from "next/image";

type ProfileData = {
  username?: string;
  displayName?: string | null;
  bio?: string | null;
  educationLevel?: string | null;
  customEducationLevel?: string | null;
  university?: string | null;
  degree?: string | null;
  customDegree?: string | null;
  major?: string | null;
  skills?: string[];
  profileImage?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  extraLinks?: { platform: string; url: string }[] | null;
};

const EDUCATION_LEVELS = ["High School", "Diploma", "Bachelor", "Master", "PhD", "Other"];
const DEGREE_TYPES = [
  "IT",
  "Computer Science",
  "Cybersecurity",
  "Software Engineering",
  "Data Science",
  "Networking",
  "Animation / Motion Graphics",
  "Other",
];

export default function ProfileForm({
  initialData,
  userImage,
}: {
  initialData: ProfileData | null;
  userImage?: string | null;
}) {
  const [formData, setFormData] = useState({
    username: initialData?.username || "",
    displayName: initialData?.displayName || "",
    bio: initialData?.bio || "",
    educationLevel: initialData?.educationLevel || "",
    customEducationLevel: initialData?.customEducationLevel || "",
    university: initialData?.university || "",
    degree: initialData?.degree || "",
    customDegree: initialData?.customDegree || "",
    major: initialData?.major || "",
    skills: initialData?.skills?.join(", ") || "",
    profileImage: initialData?.profileImage || "",
    linkedinUrl: initialData?.linkedinUrl || "",
    githubUrl: initialData?.githubUrl || "",
  });

  const [extraLinks, setExtraLinks] = useState<{ platform: string; url: string }[]>(
    initialData?.extraLinks || []
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError(null);
    setSuccess(false);
  };

  const handleAddLink = () => {
    setExtraLinks([...extraLinks, { platform: "", url: "" }]);
  };

  const handleLinkChange = (index: number, field: "platform" | "url", value: string) => {
    const updated = [...extraLinks];
    updated[index][field] = value;
    setExtraLinks(updated);
  };

  const handleRemoveLink = (index: number) => {
    setExtraLinks(extraLinks.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, extraLinks }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile.");
      }

      setSuccess(true);
      window.location.reload(); // Force refresh to update Navbar/Dashboard immediately
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const displayAvatar = formData.profileImage || userImage;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Avatar Area */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-white/5">
        <div className="shrink-0">
          {displayAvatar ? (
            <Image
              src={displayAvatar}
              alt="Avatar"
              width={80}
              height={80}
              className="rounded-2xl ring-2 ring-cyan-500/30 shadow-lg object-cover h-20 w-20"
            />
          ) : (
            <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center text-3xl font-bold text-slate-500">
              U
            </div>
          )}
        </div>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Profile Image URL
          </label>
          <input
            type="url"
            name="profileImage"
            placeholder="https://example.com/avatar.png"
            value={formData.profileImage}
            onChange={handleChange}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
          />
          <p className="text-xs text-slate-500 mt-1.5">
            Leave blank to use your default Google/OAuth image.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Unique Username *
          </label>
          <input
            type="text"
            name="username"
            required
            placeholder="johndoe123"
            value={formData.username}
            onChange={handleChange}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
          />
          <p className="text-xs text-slate-500 mt-1.5">
            Only lowercase letters, numbers, underscores, and dots (3-30 chars).
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Display Name
          </label>
          <input
            type="text"
            name="displayName"
            placeholder="John Doe"
            value={formData.displayName}
            onChange={handleChange}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Bio</label>
        <textarea
          name="bio"
          rows={3}
          placeholder="Tell everyone a little about yourself..."
          value={formData.bio}
          onChange={handleChange}
          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none resize-none"
        />
      </div>

      {/* Education & Skills */}
      <div className="pt-6 border-t border-white/5">
        <h3 className="text-lg font-semibold text-white mb-4">Education & Skills</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Education Level
              </label>
              <select
                name="educationLevel"
                value={formData.educationLevel}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
              >
                <option value="">Select Level</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
            {formData.educationLevel === "Other" && (
              <input
                type="text"
                name="customEducationLevel"
                placeholder="Specify your level"
                value={formData.customEducationLevel}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none animate-fade-in-up"
              />
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Degree / Program
              </label>
              <select
                name="degree"
                value={formData.degree}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
              >
                <option value="">Select Degree/Program</option>
                {DEGREE_TYPES.map((deg) => (
                  <option key={deg} value={deg}>{deg}</option>
                ))}
              </select>
            </div>
            {formData.degree === "Other" && (
              <input
                type="text"
                name="customDegree"
                placeholder="Specify your degree"
                value={formData.customDegree}
                onChange={handleChange}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none animate-fade-in-up"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              University / School
            </label>
            <input
              type="text"
              name="university"
              placeholder="e.g. MIT, Stanford"
              value={formData.university}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Major / Specialization
            </label>
            <input
              type="text"
              name="major"
              placeholder="e.g. Cybersecurity, Networking"
              value={formData.major}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Skills (comma separated)
        </label>
        <input
          type="text"
          name="skills"
          placeholder="e.g. Python, Networking, Linux"
          value={formData.skills}
          onChange={handleChange}
          className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
        />
      </div>

      {/* Social Links */}
      <div className="pt-6 border-t border-white/5">
        <h3 className="text-lg font-semibold text-white mb-4">Social & Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">LinkedIn URL</label>
            <input
              type="url"
              name="linkedinUrl"
              placeholder="https://linkedin.com/in/username"
              value={formData.linkedinUrl}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">GitHub URL</label>
            <input
              type="url"
              name="githubUrl"
              placeholder="https://github.com/username"
              value={formData.githubUrl}
              onChange={handleChange}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-slate-300">Custom Links</label>
            <button
              type="button"
              onClick={handleAddLink}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              + Add Link
            </button>
          </div>
          <div className="space-y-3">
            {extraLinks.map((link, idx) => (
              <div key={idx} className="flex gap-3">
                <input
                  type="text"
                  placeholder="Platform (e.g. Portfolio)"
                  value={link.platform}
                  onChange={(e) => handleLinkChange(idx, "platform", e.target.value)}
                  className="w-1/3 bg-slate-900/50 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
                />
                <input
                  type="url"
                  placeholder="URL (e.g. https://...)"
                  value={link.url}
                  onChange={(e) => handleLinkChange(idx, "url", e.target.value)}
                  className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveLink(idx)}
                  className="px-3 text-red-400 hover:text-red-300 bg-red-400/10 rounded-xl"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
          Profile successfully updated!
        </div>
      )}

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="py-2.5 px-6 rounded-xl font-medium text-white bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          {isLoading ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
