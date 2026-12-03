import { useId } from 'react';
import { input, label } from '../../utils/ui.js';

export default function Field({ label: text, as = 'input', className = '', id, children, ...props }) {
  const autoId = useId();
  const fieldId = id || autoId;
  const Tag = as;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className={label}>{text}</label>
      <Tag id={fieldId} className={input} {...props}>{children}</Tag>
    </div>
  );
}
