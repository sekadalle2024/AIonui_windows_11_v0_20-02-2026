/**
 * JSON Validator and Cleaner for NotebookLM responses
 * Backend responsibility: Validate and clean JSON data
 */

export interface ValidationResult {
  isValid: boolean;
  data: any;
  errors: string[];
  warnings: string[];
}

/**
 * Validate and clean JSON response from NotebookLM
 */
export class NotebookLMJsonValidator {
  /**
   * Validate and clean JSON string
   */
  static validateAndClean(jsonString: string): ValidationResult {
    const result: ValidationResult = {
      isValid: false,
      data: null,
      errors: [],
      warnings: [],
    };

    try {
      // Step 1: Extract JSON from response
      const extractedJson = this.extractJson(jsonString);
      if (!extractedJson) {
        result.errors.push('No valid JSON found in response');
        return result;
      }

      // Step 2: Parse JSON
      let data: any;
      try {
        data = JSON.parse(extractedJson);
      } catch (error: any) {
        result.errors.push(`JSON parse error: ${error.message}`);
        return result;
      }

      // Step 3: Clean and normalize data
      data = this.cleanData(data);

      // Step 4: Validate structure
      const structureValidation = this.validateStructure(data);
      result.errors.push(...structureValidation.errors);
      result.warnings.push(...structureValidation.warnings);

      // Step 5: Set result
      result.data = data;
      result.isValid = result.errors.length === 0;

      return result;
    } catch (error: any) {
      result.errors.push(`Validation error: ${error.message}`);
      return result;
    }
  }

  /**
   * Extract JSON from response string
   */
  private static extractJson(response: string): string | null {
    // Try to parse the whole string first
    try {
      JSON.parse(response);
      return response;
    } catch {
      // Try to extract JSON object
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return jsonMatch[0];
      }

      // Try to extract JSON array
      const arrayMatch = response.match(/\[[\s\S]*\]/);
      if (arrayMatch) {
        return arrayMatch[0];
      }

      return null;
    }
  }

  /**
   * Clean and normalize data
   */
  private static cleanData(data: any): any {
    // Handle nested value.answer structure
    if (data && typeof data === 'object' && data.value && data.value.answer) {
      try {
        return JSON.parse(data.value.answer);
      } catch {
        return data.value.answer;
      }
    }

    // Remove null/undefined values
    if (Array.isArray(data)) {
      return data.filter(item => item !== null && item !== undefined).map(item => this.cleanData(item));
    }

    if (typeof data === 'object' && data !== null) {
      const cleaned: any = {};
      for (const [key, value] of Object.entries(data)) {
        if (value !== null && value !== undefined) {
          cleaned[key] = this.cleanData(value);
        }
      }
      return cleaned;
    }

    return data;
  }

  /**
   * Validate data structure
   */
  private static validateStructure(data: any): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (data === null || data === undefined) {
      errors.push('Data is null or undefined');
      return { errors, warnings };
    }

    // Check if data is empty
    if (Array.isArray(data) && data.length === 0) {
      warnings.push('Data array is empty');
    }

    if (typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0) {
      warnings.push('Data object is empty');
    }

    // Validate array structure
    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          // Check for consistent keys
          const keys = Object.keys(item);
          if (keys.length === 0) {
            warnings.push(`Item at index ${index} has no keys`);
          }
        }
      });
    }

    return { errors, warnings };
  }

  /**
   * Get data type for frontend
   */
  static getDataType(data: any): 'array' | 'object' | 'table' | 'nested' | 'primitive' {
    if (Array.isArray(data)) {
      if (data.length > 0 && typeof data[0] === 'object') {
        // Check if all items have the same keys (table structure)
        const firstKeys = Object.keys(data[0]).sort();
        const isTable = data.every(item => {
          if (typeof item !== 'object') return false;
          const itemKeys = Object.keys(item).sort();
          return JSON.stringify(itemKeys) === JSON.stringify(firstKeys);
        });
        return isTable ? 'table' : 'nested';
      }
      return 'array';
    }

    if (typeof data === 'object' && data !== null) {
      // Check if it's a simple object (all values are primitives)
      const values = Object.values(data);
      const isSimple = values.every(v => typeof v !== 'object' || v === null);
      return isSimple ? 'object' : 'nested';
    }

    return 'primitive';
  }

  /**
   * Extract table metadata for frontend
   */
  static extractTableMetadata(data: any): {
    columns: string[];
    rows: number;
    hasNestedData: boolean;
  } | null {
    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    const firstItem = data[0];
    if (typeof firstItem !== 'object' || firstItem === null) {
      return null;
    }

    const columns = Object.keys(firstItem);
    const hasNestedData = data.some(item =>
      Object.values(item).some(v => typeof v === 'object' && v !== null)
    );

    return {
      columns,
      rows: data.length,
      hasNestedData,
    };
  }
}

/**
 * Response wrapper for API
 */
export interface NotebookLMResponse {
  success: boolean;
  notebookId?: string;
  notebookTitle?: string;
  matchScore?: number;
  data?: any;
  dataType?: 'array' | 'object' | 'table' | 'nested' | 'primitive';
  tableMetadata?: {
    columns: string[];
    rows: number;
    hasNestedData: boolean;
  } | null;
  validation?: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  };
  rawResponse?: string;
  error?: string;
}
