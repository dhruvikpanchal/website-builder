import { useState, useEffect } from 'react';
import { XIcon } from 'lucide-react';

interface EditerPanelProps {
  selectedElement: {
    tagName: string;
    className: string;
    text: string;
    styles: {
      padding: string;
      margin: string;
      backgroundColor: string;
      color: string;
      fontSize: string;
      fontWeight: string;
      textAlign: string;
    };
  } | null;

  onUpdate: (updates: any) => void;
  onClose: () => void;
}

const EditerPanel = ({ selectedElement, onUpdate, onClose }: EditerPanelProps) => {
  const [values, setValues] = useState(selectedElement);

  useEffect(() => {
    setValues(selectedElement);
  }, [selectedElement]);

  if (!selectedElement || !values) return null;

  const handleChange = (field: string, value: string) => {
    const newValues = { ...values, [field]: value };
    if (field in values.styles) {
      newValues.styles = { ...values.styles, [field]: value };
    }
    setValues(newValues);
    onUpdate(newValues);
  };

  const handleStyleChange = (styleName: string, value: string) => {
    const newValues = { ...values.styles, [styleName]: value };
    setValues({ ...values, styles: newValues });
    onUpdate({ styles: { [styleName]: value } });
  };

  const colorToHex = (color: string) => {
    if (!color) return '#000000';

    if (color.startsWith('#')) {
      return color.slice(0, 7); // ensure #RRGGBB only
    }

    const rgb = color.match(/\d+/g);

    if (!rgb || rgb.length < 3) return '#000000';

    const r = Number(rgb[0]).toString(16).padStart(2, '0');
    const g = Number(rgb[1]).toString(16).padStart(2, '0');
    const b = Number(rgb[2]).toString(16).padStart(2, '0');

    return `#${r}${g}${b}`.slice(0, 7);
  };

  return (
    <div className="absolute top-4 right-4 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-50 animate-fade-in fade-in">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-gray-800">Edit Element</h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
        >
          <XIcon className="w-4 h-4 text-gray-500" />
        </button>
      </div>
      <div className="space-y-4 text-black">
        <div className="">
          <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
            Text Content
          </label>
          <textarea
            value={values.text}
            onChange={(e) => handleChange('text', e.target.value)}
            className="w-full text-sm p-2 border border-gray-400 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none min-h-20"
          />
        </div>

        <div className="">
          <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
            Class Name
          </label>
          <input
            type="text"
            value={values.className || ''}
            onChange={(e) => handleChange('className', e.target.value)}
            className="w-full text-sm p-2 border border-gray-400 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="">
            <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
              Padding
            </label>
            <input
              type="text"
              value={values.styles.padding}
              onChange={(e) => handleStyleChange('padding', e.target.value)}
              className="w-full text-sm p-2 border border-gray-400 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="">
            <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
              Margin
            </label>
            <input
              type="text"
              value={values.styles.margin}
              onChange={(e) => handleStyleChange('margin', e.target.value)}
              className="w-full text-sm p-2 border border-gray-400 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="">
            <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
              Font Size
            </label>
            <input
              type="text"
              value={values.styles.fontSize}
              onChange={(e) => handleStyleChange('fontSize', e.target.value)}
              className="w-full text-sm p-2 border border-gray-400 rounded-md focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="">
            <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
              Background Color
            </label>
            <input
              type="color"
              value={colorToHex(values.styles.backgroundColor) || '#000000'}
              onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
              className="w-6 h-6 cursor-pointer"
            />
            <span className="text-xs text-gray-500 truncate">
              {values.styles.backgroundColor}
            </span>
          </div>

          <div className="">
            <label htmlFor="" className="block text-xs font-medium text-gray-500 mb-1">
              Text Color
            </label>
            <input
              type="color"
              value={colorToHex(values.styles.color) || '#000000'}
              onChange={(e) => handleStyleChange('color', e.target.value)}
              className="w-6 h-6 cursor-pointer"
            />
            <span className="text-xs text-gray-500 truncate">{values.styles.color}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditerPanel;
