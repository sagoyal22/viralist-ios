import React from 'react';

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

export const linkifyText = (text: string): React.ReactNode => {
  const parts = text.split(URL_REGEX);
  return parts.map((part, i) => {
    if (URL_REGEX.test(part)) {
      URL_REGEX.lastIndex = 0;
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-600 underline underline-offset-2 hover:text-pink-500 transition-colors break-all"
        >
          {part}
        </a>
      );
    }
    return part;
  });
};
