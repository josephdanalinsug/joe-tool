"use client"

import { useEffect, useState } from "react"
import { Copy, Info } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

const payloads = [
  {
    label: "GitHub",
    json: {
      workflowId: "42760",
      campaignId: "NOVA_2026-01",
      sourceLanguage: "en-US",
      targetLanguages: ["ar_AE"],
      assets: [
        "en-US/android/app/src/main/res/values/strings.xml",
        "en-US/shared/i18n/dynamic-ui.json",
        "en-US/web/src/i18n/global.json",
      ],
      comments: "This is a test git",
      reference: "https://github...",
    },
  },
  {
    label: "AEM Assets",
    json: {
      workflowId: "42758",
      campaignId: "NOVA_2026-01",
      sourceLanguage: "en",
      targetLanguages: ["fr_FR", "de_DE", "ar_AE"],
      assets: [
        "/content/dam/xtm-connect-test/nova-assets/en/product-copy.xml",
        "/content/dam/xtm-connect-test/nova-assets/en/hero-banner.xml",
        "/content/dam/xtm-connect-test/nova-assets/en/social-captions.json",
        "/content/dam/xtm-connect-test/nova-assets/en/launch-email.json",
      ],
      comments: "This is a test comment",
      reference: "https://aem...",
    },
  },
  {
    label: "Workbook",
    json: {
      workflowId: "42759",
      campaignId: "NOVA_2026-01",
      sourceLanguage: "en_US",
      targetLanguages: ["fr_FR", "de_DE", "ar_AE"],
      assets: [
        "/content/dam/xtm-connect-test/SOURCE%20FILE%20TO%20BE%20USED%20-%20Copy.xlsx",
      ],
      comments: "This is a test workbook",
      reference: "https://aem...",
    },
  },
]

const languageOptions = [
  "fr_FR",
  "de_DE",
  "ar_AE",
  "es_ES",
  "it_IT",
  "ja_JP",
  "ko_KR",
]

function freshJobIds() {
  return Object.fromEntries(
    payloads.map(({ label }) => [label, crypto.randomUUID()])
  )
}

function defaultTargetLanguages() {
  return Object.fromEntries(
    payloads.map(({ label, json }) => [label, json.targetLanguages])
  )
}

export default function Page() {
  // Generated on mount rather than at render time so the server and client
  // markup match (randomUUID would differ between the two).
  const [jobIds, setJobIds] = useState<Record<string, string>>({})
  const [targetLanguages, setTargetLanguages] = useState<
    Record<string, string[]>
  >(defaultTargetLanguages)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random values can only be generated client-side, after hydration
    setJobIds(freshJobIds())
  }, [])

  function toggleLanguage(label: string, lang: string) {
    setTargetLanguages((current) => {
      const selected = current[label] ?? []
      const next = selected.includes(lang)
        ? selected.filter((l) => l !== lang)
        : languageOptions.filter((l) => selected.includes(l) || l === lang)
      return { ...current, [label]: next }
    })
  }

  async function copy(label: string, text: string) {
    await navigator.clipboard.writeText(text)
    toast.success(`${label} payload copied to clipboard`)
    setJobIds((current) => ({ ...current, [label]: crypto.randomUUID() }))
  }

  return (
    <div className="min-h-svh p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <h1 className="font-medium">Job payloads</h1>
        <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          <p>
            Each <code className="font-mono">jobId</code> is a fresh UUID
            generated when the page loads and regenerated after every copy, so
            every payload you copy carries a unique job ID.
          </p>
        </div>
        {payloads.map(({ label, json }) => {
          const selected = targetLanguages[label] ?? []
          const text = JSON.stringify(
            { jobId: jobIds[label] ?? "", ...json, targetLanguages: selected },
            null,
            4
          )
          return (
            <div key={label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">{label}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="cursor-pointer gap-1 text-xs text-muted-foreground"
                  onClick={() => copy(label, text)}
                >
                  <Copy className="size-3.5" /> Click to copy
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-muted-foreground">
                  Target languages:
                </span>
                {languageOptions.map((lang) => {
                  const isSelected = selected.includes(lang)
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(label, lang)}
                      aria-pressed={isSelected}
                      className={
                        "cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-xs transition-colors " +
                        (isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted")
                      }
                    >
                      {lang}
                    </button>
                  )
                })}
              </div>
              <textarea
                readOnly
                value={text}
                rows={text.split("\n").length}
                onClick={() => copy(label, text)}
                className="w-full cursor-pointer resize-none rounded-md border bg-muted/50 p-3 font-mono text-xs leading-relaxed transition-colors hover:bg-muted focus:outline-none"
                aria-label={`${label} JSON payload, click to copy`}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
