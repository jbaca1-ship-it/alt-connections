"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type WorkshopPetitionClientProps = {
  words: string[];
};

export default function WorkshopPetitionClient({ words }: WorkshopPetitionClientProps) {
  const [displayName, setDisplayName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const canSubmit = words.length === 16 && new Set(words).size === 16 && displayName.trim() && message.trim().length >= 10;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    const response = await fetch("/api/workshop/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, contactEmail, message, sourceWords: words })
    });

    if (!response.ok) {
      setStatus("Could not submit petition.");
      return;
    }

    setStatus("Petition submitted. Admin can review and create categories.");
    setMessage("");
  };

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Workshop Petition</h1>
      <Card className="space-y-2">
        <h2 className="text-lg font-semibold">Imported source words</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {words.map((word) => (
            <div key={word} className="tile text-center">
              {word}
            </div>
          ))}
        </div>
        {words.length !== 16 && <p className="text-sm text-red-600">This page requires exactly 16 imported words.</p>}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">Petition admin to create categories</h2>
        <p className="mt-1 text-sm text-violet-600 dark:text-violet-300">
          Category creation is admin-only. Submit your petition and rationale below.
        </p>
        <form onSubmit={submit} className="mt-3 space-y-3">
          <Input placeholder="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
          <Input placeholder="Email (optional)" value={contactEmail} onChange={(event) => setContactEmail(event.target.value)} />
          <Textarea
            className="h-36"
            placeholder="Describe your proposed categories and why they should be added (min 10 chars)."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <Button type="submit" disabled={!canSubmit}>
            Submit Petition
          </Button>
          {status && <p className="text-sm text-violet-600 dark:text-violet-300">{status}</p>}
        </form>
      </Card>
    </main>
  );
}
