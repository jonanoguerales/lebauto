"use client";

import React, { useState, KeyboardEvent } from 'react';
import { Input } from '@/common/components/ui/input';
import { Badge } from '@/common/components/ui/badge';
import { X } from 'lucide-react';
import { addTag } from '../../dashboard-chargers.form';

// El resto de props (id, aria-*, ref…) van al campo de texto: así `FormControl` le asocia etiqueta, ayuda y error.
interface InputTagsProps extends Omit<React.ComponentProps<typeof Input>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'onKeyDown'> {
  value: string[];
  onChange: (tags: string[]) => void;
}

export function InputTags({ value = [], onChange, placeholder, ...props }: InputTagsProps) {
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter que confirma una composición (IME): no añade la etiqueta. 229 es el código que da Safari en ese caso.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();
      const nextTags = addTag(value, inputValue);
      if (nextTags !== value) onChange(nextTags);
      setInputValue('');
    } else if (e.key === 'Backspace' && inputValue === '' && value.length > 0) {
      e.preventDefault();
      onChange(value.slice(0, -1));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(value.filter(tag => tag !== tagToRemove));
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((tag, index) => (
          <Badge key={index} variant="secondary" className="flex min-h-11 items-center py-0 pr-0">
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag)}
              className="flex size-11 items-center justify-center rounded-full hover:bg-muted-foreground/20"
              aria-label={`Eliminar característica ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        {...props}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleInputKeyDown}
        placeholder={placeholder || "Añadir característica..."}
      />
    </div>
  );
}