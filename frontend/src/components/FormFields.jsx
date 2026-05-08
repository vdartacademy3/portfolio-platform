import { Upload } from 'lucide-react';
import { mediaUrl } from '../lib/api';

export function DynamicFields({ config, value, onChange }) {
  return (
    <div className="flex flex-col gap-4">
      {config.fields.map(([name, label, type, required, options]) => {
        if (type === 'textarea') {
          return (
            <div key={name}>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {label}{required && <span className="text-red-400 ml-0.5">*</span>}
              </label>
              <textarea
                className="input-base resize-none"
                rows={4}
                value={value[name] || ''}
                onChange={(e) => onChange({ ...value, [name]: e.target.value })}
                required={required}
              />
            </div>
          );
        }
        if (type === 'select') {
          return (
            <div key={name}>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {label}{required && <span className="text-red-400 ml-0.5">*</span>}
              </label>
              <select
                className="input-base"
                value={value[name] || ''}
                onChange={(e) => onChange({ ...value, [name]: e.target.value })}
                required={required}
              >
                {options.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
          );
        }
        if (type?.startsWith('file')) {
          return (
            <FileControl
              key={name}
              label={label}
              accept={type === 'file:image' ? 'image/*' : 'application/pdf'}
              value={value[name]}
              onChange={(file) => onChange({ ...value, [name]: file })}
            />
          );
        }
        return (
          <div key={name}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {label}{required && <span className="text-red-400 ml-0.5">*</span>}
            </label>
            <input
              type={type}
              className="input-base"
              min={type === 'number' ? '0' : undefined}
              max={name === 'percentage' ? '100' : undefined}
              value={value[name] || ''}
              onChange={(e) => onChange({ ...value, [name]: e.target.value })}
              required={required}
            />
          </div>
        );
      })}
    </div>
  );
}

export function FileControl({ label, accept, value, onChange }) {
  const isImage = accept === 'image/*';
  const preview = value instanceof File
    ? URL.createObjectURL(value)
    : typeof value === 'string' && value
    ? mediaUrl(value)
    : null;

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </label>
      <label className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-[#30363d] bg-slate-50 dark:bg-[#0d1117] cursor-pointer hover:border-[#00d4aa] transition-colors group">
        {isImage && preview ? (
          <img src={preview} alt="" className="w-10 h-10 rounded-lg object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-[#00d4aa]/10 flex items-center justify-center group-hover:bg-[#00d4aa]/20 transition-colors">
            <Upload size={18} className="text-[#00d4aa]" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
            {value instanceof File ? value.name : preview ? 'File uploaded' : `Choose ${label}`}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {isImage ? 'PNG, JPG, WebP' : 'PDF only'}
          </p>
        </div>
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => onChange(e.target.files[0] || null)}
        />
      </label>
    </div>
  );
}
