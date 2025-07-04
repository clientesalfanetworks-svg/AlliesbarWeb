import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useBottles } from '@/context/BottlesContext';
import { bottleCategories, bottleColors, bottleTypes, type Bottle } from '@/core/models/bottle';
import CountrySelector, { type SelectMenuOption } from '@/components/ui/countrySelector';
import { COUNTRIES } from '@/data/countries';
import { FormField } from '@/components/ui/FormField';
import { FloatingInput } from '@/components/ui/FloatingInput';
import { TextInput } from '@/components/ui/TextInput';
import { Select } from '@/components/ui/Select';
import { DateInput } from '@/components/ui/DateInput';
import { Button } from '@/components/ui/Button';
import { FaTimes, FaWineBottle, FaTag, FaBarcode, FaCube, FaRuler, FaDollarSign, FaImage, FaBox } from 'react-icons/fa';

// Schema de validación
const bottleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  brand: z.string().min(1, 'Brand is required'),
  type: z.string().min(1, 'Type is required'),
  category: z.string().min(1, 'Category is required'),
  color: z.string().min(1, 'Color is required'),
  milliliters: z.number().min(1, 'Volume must be greater than 0'),
  height: z.number().min(0.1, 'Height must be greater than 0'),
  countryOfOrigin: z.string(),
  manufacture: z.string(),
  cost: z.number().min(0, 'Cost cannot be negative'),
  retailPrice: z.number().min(0, 'Retail price cannot be negative'),
  barcode: z.string().optional(),
  photo: z.string().url().optional().or(z.literal('')),
  container: z.string().optional(),
  QRCode: z.string().optional(),
  productionDate: z.string().optional(),
});

type BottleFormData = z.infer<typeof bottleSchema>;

interface CreateBottleFormProps {
    onClose: () => void;
    onSuccess?: () => void;
    isOpen: boolean;
}

const CreateBottleForm: React.FC<CreateBottleFormProps> = ({ onClose, onSuccess, isOpen }) => {
    const { createBottle, loading } = useBottles();
    
    const form = useForm<BottleFormData>({
        resolver: zodResolver(bottleSchema),
        defaultValues: {
            name: '',
            brand: '',
            type: 'DARK_BEER',
            category: 'WHISKEY',
            color: 'BLACK',
            milliliters: 750,
            height: 25,
            countryOfOrigin: 'US',
            manufacture: 'US',
            barcode: '',
            photo: '',
            cost: 0,
            retailPrice: 0,
            container: 'Bottle',
            QRCode: '',
            productionDate: new Date().toISOString().split('T')[0],
        }
    });

    const onSubmit = async (data: BottleFormData) => {
        try {
            await createBottle(data as Omit<Bottle, "id">);
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error('Error creating bottle:', error);
        }
    };

    const handleCountryChange = (field: 'countryOfOrigin' | 'manufacture') => (value: string) => {
        form.setValue(field, value);
    };

    if (!isOpen) return null;

    // Transform options
    const typeOptions = Object.entries(bottleTypes).map(([key, value]) => ({
        value: key,
        label: value
    }));

    const categoryOptions = Object.entries(bottleCategories).map(([key, value]) => ({
        value: key,
        label: value
    }));

    const colorOptions = Object.entries(bottleColors).map(([key, value]) => ({
        value: key,
        label: value
    }));

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="bg-primary-gradient text-white p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <FaWineBottle className="text-2xl" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">Add New Bottle</h2>
                                <p className="text-white/80 text-sm">Create a new bottle entry for your inventory</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                            disabled={loading}
                        >
                            <FaTimes className="text-xl" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="p-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Basic Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Basic Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FloatingInput
                                    id="name"
                                    label="Name"
                                    registration={form.register("name")}
                                    error={form.formState.errors.name}
                                    icon={<FaTag />}
                                    required
                                />

                                <FloatingInput
                                    id="brand"
                                    label="Brand"
                                    registration={form.register("brand")}
                                    error={form.formState.errors.brand}
                                    icon={<FaTag />}
                                    required
                                />

                                <FormField label="Type" required>
                                    <Select
                                        name="type"
                                        value={form.watch("type")}
                                        onChange={(e) => form.setValue("type", e.target.value)}
                                        options={typeOptions}
                                        required
                                    />
                                </FormField>

                                <FormField label="Category" required>
                                    <Select
                                        name="category"
                                        value={form.watch("category")}
                                        onChange={(e) => form.setValue("category", e.target.value)}
                                        options={categoryOptions}
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Physical Properties */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Physical Properties
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField label="Volume (ml)" required error={form.formState.errors.milliliters?.message}>
                                    <TextInput
                                        name="milliliters"
                                        value={form.watch("milliliters")}
                                        onChange={(e) => form.setValue("milliliters", Number(e.target.value))}
                                        type="number"
                                        min="1"
                                        placeholder="750"
                                        required
                                    />
                                </FormField>

                                <FormField label="Height (cm)" required error={form.formState.errors.height?.message}>
                                    <TextInput
                                        name="height"
                                        value={form.watch("height")}
                                        onChange={(e) => form.setValue("height", Number(e.target.value))}
                                        type="number"
                                        min="0.1"
                                        step="0.1"
                                        placeholder="25.0"
                                        required
                                    />
                                </FormField>

                                <FormField label="Color" required>
                                    <Select
                                        name="color"
                                        value={form.watch("color")}
                                        onChange={(e) => form.setValue("color", e.target.value)}
                                        options={colorOptions}
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Origin Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Origin Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Country of Origin">
                                    <CountrySelector
                                        id="countryOfOrigin"
                                        onChange={handleCountryChange('countryOfOrigin')}
                                        name="countryOfOrigin"
                                        selectedValue={
                                            COUNTRIES.find(option => option.value === form.watch("countryOfOrigin")) ||
                                            COUNTRIES[0]
                                        }
                                    />
                                </FormField>

                                <FormField label="Manufacture">
                                    <CountrySelector
                                        id="manufacture"
                                        onChange={handleCountryChange('manufacture')}
                                        name="manufacture"
                                        selectedValue={
                                            COUNTRIES.find(option => option.value === form.watch("manufacture")) as SelectMenuOption
                                        }
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Pricing */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Pricing
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Cost" required error={form.formState.errors.cost?.message}>
                                    <TextInput
                                        name="cost"
                                        value={form.watch("cost")}
                                        onChange={(e) => form.setValue("cost", Number(e.target.value))}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                    />
                                </FormField>

                                <FormField label="Retail Price" required error={form.formState.errors.retailPrice?.message}>
                                    <TextInput
                                        name="retailPrice"
                                        value={form.watch("retailPrice")}
                                        onChange={(e) => form.setValue("retailPrice", Number(e.target.value))}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Additional Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Additional Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FloatingInput
                                    id="photo"
                                    label="Photo URL"
                                    type="url"
                                    registration={form.register("photo")}
                                    error={form.formState.errors.photo}
                                    icon={<FaImage />}
                                    // placeholder="https://example.com/image.jpg"
                                />

                                <FloatingInput
                                    id="container"
                                    label="Container"
                                    registration={form.register("container")}
                                    icon={<FaBox />}
                                    // placeholder="Bottle"
                                />

                                <FloatingInput
                                    id="barcode"
                                    label="Barcode"
                                    registration={form.register("barcode")}
                                    icon={<FaBarcode />}
                                    // placeholder="Enter barcode"
                                />

                                <FormField label="Production Date">
                                    <DateInput
                                        name="productionDate"
                                        value={form.watch("productionDate") || ""}
                                        onChange={(e) => form.setValue("productionDate", e.target.value)}
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={loading}
                                disabled={loading}
                            >
                                Create Bottle
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateBottleForm;