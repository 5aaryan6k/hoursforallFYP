"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiClientError, apiRequest } from "@/lib/api";
import type { FullProfile, ProficiencyLevel, SkillDirection } from "@/types/hfa";

export default function ProfilePage() {
  const [profileData, setProfileData] = useState<FullProfile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [interests, setInterests] = useState("");
  const [skillName, setSkillName] = useState("");
  const [direction, setDirection] = useState<SkillDirection>("OFFERED");
  const [proficiency, setProficiency] = useState<ProficiencyLevel>("INTERMEDIATE");
  const [experience, setExperience] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const data = await apiRequest<{ profile: FullProfile }>("/profiles/me");
      setProfileData(data.profile);
      setDisplayName(data.profile.profile?.displayName ?? "");
      setBio(data.profile.profile?.bio ?? "");
      setLocation(data.profile.profile?.location ?? "");
      setInterests(data.profile.profile?.interests ?? "");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load profile");
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await apiRequest("/profiles/me", {
        method: "PUT",
        body: JSON.stringify({ displayName, bio, location, interests }),
      });
      setMessage("Profile updated.");
      await loadProfile();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to update profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await apiRequest("/profiles/me/skills", {
        method: "POST",
        body: JSON.stringify({ name: skillName, direction, proficiency, experience }),
      });
      setSkillName("");
      setExperience("");
      setMessage("Skill saved.");
      await loadProfile();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to add skill");
    }
  }

  async function handleRemoveSkill(skillId: string) {
    setError(null);
    try {
      await apiRequest(`/profiles/me/skills/${skillId}`, { method: "DELETE" });
      await loadProfile();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to remove skill");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-bold text-slate-900">Your Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update your personal details, interests, and skills offered or wanted.
        </p>

        {error ? (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <Input
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <Input
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Kathmandu or Remote"
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#4B42C2] focus:outline-none"
              placeholder="Tell other members about your background..."
            />
          </div>
          <Input
            label="Interests"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="e.g. Python, UI Design, Public Speaking"
          />
          <Button type="submit" loading={saving}>
            Save Profile
          </Button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">Skills &amp; Experience</h2>

        <form onSubmit={handleAddSkill} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Skill name"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="e.g. TypeScript"
            required
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Type</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as SkillDirection)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="OFFERED">Skill Offered</option>
              <option value="WANTED">Skill Wanted</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Proficiency</label>
            <select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value as ProficiencyLevel)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="EXPERT">Expert</option>
            </select>
          </div>
          <Input
            label="Experience note (optional)"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="e.g. 2 years teaching peers"
          />
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary">
              Add Skill
            </Button>
          </div>
        </form>

        <ul className="mt-6 divide-y divide-slate-200">
          {(profileData?.skills ?? []).map((skill) => (
            <li key={skill.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div>
                <span className="font-semibold text-slate-900">{skill.name}</span>
                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {skill.direction}
                </span>
                <span className="ml-2 text-xs text-slate-500">{skill.proficiency}</span>
                {skill.experience ? (
                  <p className="text-xs text-slate-500">{skill.experience}</p>
                ) : null}
              </div>
              <Button variant="outline" onClick={() => void handleRemoveSkill(skill.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
