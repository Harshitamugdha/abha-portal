"use client";

import { Icon } from "@/components/ui/icon";
import { useT } from "@/i18n/language-provider";

function checkRules(name: string) {
  return [
    { text: "8 to 18 characters", passes: name.length >= 8 && name.length <= 18 },
    { text: "Letters, numbers, dots and underscores only", passes: /^[a-z0-9._]+$/.test(name) },
    { text: "Starts and ends with a letter or number", passes: /^[a-z0-9]/.test(name) && /[a-z0-9]$/.test(name) },
    { text: "No two dots or underscores together", passes: name !== "" && !/[._]{2}/.test(name) },
  ];
}

export function followsRules(name: string) {
  return checkRules(name).every((rule) => rule.passes);
}

type AddressFieldProps = {
  label: string;
  name: string;
  onChange: (name: string) => void;
};

export function AddressField({ label, name, onChange }: AddressFieldProps) {
  const t = useT();

  return (
    <>
      <label className="label">
        {t(label)}
        <span className="input-group">
          <input
            className="input"
            value={name}
            onChange={(event) => onChange(event.target.value.toLowerCase())}
            maxLength={18}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="address-rules"
            required
          />
          <span className="input-suffix">@abdm</span>
        </span>
      </label>

      <ul id="address-rules" className="rules">
        {checkRules(name).map((rule) => (
          <li key={rule.text} className={rule.passes ? "rule-passes" : "muted"}>
            <Icon name={rule.passes ? "done" : "todo"} size={20} />
            {t(rule.text)}
          </li>
        ))}
      </ul>
    </>
  );
}
