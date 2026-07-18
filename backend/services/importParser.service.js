import AppError from '../utils/AppError.js';
import { parseSpecificationContent, parseOpenApiFromObject } from './openapiParser.service.js';
import { parseArbitraryJsonDocument } from './jsonImportEngine.service.js';

/**
 * Detect import format from a parsed document.
 * Designed so future formats (Postman, Insomnia, HAR, etc.) can be added here.
 */
export const detectImportFormat = (doc) => {
  if (!doc || typeof doc !== 'object') {
    return 'unknown';
  }

  const isOpenApi3 = typeof doc.openapi === 'string' && doc.openapi.startsWith('3.');
  const isSwagger2 = doc.swagger === '2.0';
  if (isOpenApi3 || isSwagger2) {
    return 'swagger';
  }

  // Future hooks:
  // if (isPostmanCollection(doc)) return 'postman';
  // if (isInsomniaExport(doc)) return 'insomnia';
  // if (isHarFile(doc)) return 'har';

  // Any other JSON/YAML object is handled by the recursive JSON import engine
  return 'json';
};

/**
 * Parse an uploaded file by auto-detecting the format and routing to the correct parser.
 * Returns a normalized import result shared by all importers.
 */
export const parseUploadedImport = async (buffer, filename = '') => {
  const doc = parseSpecificationContent(buffer, filename);
  const format = detectImportFormat(doc);

  if (format === 'swagger') {
    const result = await parseOpenApiFromObject(doc);
    return {
      ...result,
      importType: 'swagger',
      importSource: 'swagger',
      endpoints: result.endpoints.map((ep) => ({
        ...ep,
        importType: 'swagger',
        importSource: 'swagger',
        confidenceScore: 150,
        status: 'active',
      })),
      probableEndpoints: [],
      scanStats: {
        totalObjectsScanned: Object.keys(result.endpoints || {}).length,
        endpointCandidates: result.endpointCount,
        ignored: 0,
      },
    };
  }

  if (format === 'json') {
    const result = parseArbitraryJsonDocument(doc);
    if (result.endpointCount === 0 && result.probableEndpoints.length === 0) {
      throw new AppError(
        'No API endpoints could be detected in this JSON file. Include objects with an HTTP method and a path/url/endpoint field.',
        400
      );
    }
    return result;
  }

  throw new AppError(
    'Unrecognized file format. Upload an OpenAPI/Swagger specification or any JSON file containing API endpoint definitions.',
    400
  );
};
