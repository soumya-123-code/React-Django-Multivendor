import { prettyLabel } from '../../utils/helpers'
import Input from '../ui/Input'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'
import Checkbox from '../ui/Checkbox'
import { guessType } from '../../utils/helpers'

export default function FormField({
  field,
  value,
  onChange,
  disabled,
  label,
  required,
  error,
  type,
  help,
}) {
  const t = type || field.type || guessType(field.name || field.key)
  const name = field.name || field.key
  const lbl = label ?? field.label ?? prettyLabel(name)
  const requiredField = required ?? field.required
  const asterisk = requiredField ? <span style={{ color: 'var(--nest-danger)', marginLeft: 3 }}>*</span> : null
  const common = {
    id: `ff-${name}`,
    disabled,
    value: value ?? (t === 'checkbox' ? !!value : (value ?? '')),
    label: <>{lbl}{asterisk}</>,
    placeholder: field.placeholder,
    hint: help ?? field.help,
    error,
    onChange: t === 'checkbox'
      ? (v, e) => onChange?.(name, v, e)
      : (e) => onChange?.(name, e.target.value, e),
  }
  if (t === 'textarea') return <Textarea {...common} rows={field.rows || 4} />
  if (t === 'checkbox') return <Checkbox {...common} checked={!!value} label={lbl} description={help ?? field.help} />
  if (t === 'select') return <Select {...common} options={field.options || field.choices || []} placeholder={`\u2014 Select ${lbl} \u2014`} />
  if (t === 'file') {
    return (
      <div className="form-group">
        {lbl ? <label htmlFor={common.id}>{lbl}{asterisk}</label> : null}
        <input
          id={common.id}
          type="file"
          className="form-control"
          disabled={disabled}
          onChange={(e) => onChange?.(name, e.target.files?.[0] || null, e)}
          accept={field.accept}
        />
        {help ?? field.help ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--nest-muted)' }}>{help ?? field.help}</div> : null}
      </div>
    )
  }
  return <Input {...common} type={t} icon={field.icon} iconPosition={field.iconPosition} maxLength={field.maxLength} />
}
