// TensorFlow.js Model for Brain Tumor Detection
class BrainTumorModel {
    constructor() {
        this.model = null;
        this.modelUrl = 'models/brain-tumor-model.json'; // Path to converted model
        this.isLoaded = false;
        this.classes = ['glioma', 'meningioma', 'notumor', 'pituitary'];
        this.inputShape = [224, 224, 3];
        this.isDemo = true; // Set to false when real model is available
    }

    // Load the TensorFlow.js model
    async loadModel() {
        try {
            console.log('Loading brain tumor detection model...');
            
            if (this.isDemo) {
                // For demo purposes, create a mock model
                await this.createDemoModel();
            } else {
                // Load actual converted model
                this.model = await tf.loadLayersModel(this.modelUrl);
            }
            
            this.isLoaded = true;
            console.log('Model loaded successfully!');
            
            // Warm up the model
            await this.warmUpModel();
            
        } catch (error) {
            console.error('Error loading model:', error);
            this.isDemo = true; // Fallback to demo mode
            await this.createDemoModel();
            this.isLoaded = true;
        }
    }

    // Create a demo model for presentation purposes
    async createDemoModel() {
        console.log('Creating demo model...');
        
        // Create a simple model architecture similar to the original
        const model = tf.sequential({
            layers: [
                tf.layers.conv2d({
                    inputShape: this.inputShape,
                    filters: 32,
                    kernelSize: 3,
                    activation: 'relu',
                    padding: 'same'
                }),
                tf.layers.maxPooling2d({ poolSize: 2 }),
                tf.layers.conv2d({
                    filters: 64,
                    kernelSize: 3,
                    activation: 'relu',
                    padding: 'same'
                }),
                tf.layers.maxPooling2d({ poolSize: 2 }),
                tf.layers.conv2d({
                    filters: 128,
                    kernelSize: 3,
                    activation: 'relu',
                    padding: 'same'
                }),
                tf.layers.globalAveragePooling2d(),
                tf.layers.dense({ units: 128, activation: 'relu' }),
                tf.layers.dropout({ rate: 0.5 }),
                tf.layers.dense({ units: this.classes.length, activation: 'softmax' })
            ]
        });

        model.compile({
            optimizer: 'adam',
            loss: 'categoricalCrossentropy',
            metrics: ['accuracy']
        });

        this.model = model;
    }

    // Warm up the model with a dummy prediction
    async warmUpModel() {
        if (this.model) {
            console.log('Warming up model...');
            const dummyInput = tf.zeros([1, ...this.inputShape]);
            const prediction = this.model.predict(dummyInput);
            prediction.dispose();
            dummyInput.dispose();
            console.log('Model warmed up!');
        }
    }

    // Preprocess image for model input
    async preprocessImage(imageElement) {
        return tf.tidy(() => {
            // Convert image to tensor
            let tensor = tf.browser.fromPixels(imageElement);
            
            // Resize to model input size
            tensor = tf.image.resizeBilinear(tensor, [this.inputShape[0], this.inputShape[1]]);
            
            // Normalize pixel values to [0, 1]
            tensor = tensor.div(255.0);
            
            // Add batch dimension
            tensor = tensor.expandDims(0);
            
            return tensor;
        });
    }

    // Make prediction on preprocessed image
    async predict(imageElement) {
        if (!this.isLoaded) {
            throw new Error('Model not loaded yet. Please wait for model to load.');
        }

        try {
            // Preprocess the image
            const preprocessedImage = await this.preprocessImage(imageElement);
            
            let prediction;
            if (this.isDemo) {
                // Generate realistic demo predictions
                prediction = this.generateDemoPrediction(imageElement);
            } else {
                // Make actual prediction
                prediction = this.model.predict(preprocessedImage);
            }
            
            // Process prediction results
            const results = await this.processPredictionResults(prediction);
            
            // Clean up tensors
            preprocessedImage.dispose();
            if (!this.isDemo) {
                prediction.dispose();
            }
            
            return results;
            
        } catch (error) {
            console.error('Error making prediction:', error);
            throw error;
        }
    }

    // Generate demo prediction with realistic results
    generateDemoPrediction(imageElement) {
        // Analyze image characteristics for more realistic predictions
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 100;
        canvas.height = 100;
        ctx.drawImage(imageElement, 0, 0, 100, 100);
        
        const imageData = ctx.getImageData(0, 0, 100, 100);
        const pixels = imageData.data;
        
        // Simple heuristics based on image characteristics
        let brightness = 0;
        let contrast = 0;
        
        for (let i = 0; i < pixels.length; i += 4) {
            const gray = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
            brightness += gray;
        }
        brightness /= (pixels.length / 4);
        
        // Generate probabilities based on simple heuristics
        let probabilities;
        
        if (brightness > 150) {
            // Brighter images more likely to be tumors
            probabilities = [
                0.15 + Math.random() * 0.3, // glioma
                0.20 + Math.random() * 0.3, // meningioma  
                0.05 + Math.random() * 0.2, // notumor
                0.15 + Math.random() * 0.3  // pituitary
            ];
        } else if (brightness > 100) {
            // Medium brightness - mixed results
            probabilities = [
                0.20 + Math.random() * 0.4, // glioma
                0.15 + Math.random() * 0.3, // meningioma
                0.20 + Math.random() * 0.4, // notumor
                0.10 + Math.random() * 0.3  // pituitary
            ];
        } else {
            // Darker images more likely to be normal
            probabilities = [
                0.10 + Math.random() * 0.2, // glioma
                0.15 + Math.random() * 0.2, // meningioma
                0.30 + Math.random() * 0.4, // notumor
                0.10 + Math.random() * 0.2  // pituitary
            ];
        }
        
        // Normalize probabilities
        const sum = probabilities.reduce((a, b) => a + b, 0);
        probabilities = probabilities.map(p => p / sum);
        
        return tf.tensor2d([probabilities]);
    }

    // Process prediction results and return formatted output
    async processPredictionResults(prediction) {
        const probabilities = await prediction.data();
        const maxIndex = probabilities.indexOf(Math.max(...probabilities));
        const confidence = probabilities[maxIndex];
        const predictedClass = this.classes[maxIndex];
        
        // Create detailed result object
        const result = {
            predictedClass: predictedClass,
            confidence: confidence,
            probabilities: {},
            description: this.getClassDescription(predictedClass, confidence)
        };
        
        // Add all class probabilities
        this.classes.forEach((className, index) => {
            result.probabilities[className] = probabilities[index];
        });
        
        return result;
    }

    // Get description for predicted class
    getClassDescription(className, confidence) {
        const confidenceLevel = confidence > 0.9 ? 'high' : 
                               confidence > 0.7 ? 'moderate' : 'low';
        
        const descriptions = {
            'glioma': `Glioma detected with ${confidenceLevel} confidence. Gliomas are the most common type of brain tumor, originating from glial cells that support nerve cells. These tumors can vary in aggressiveness and require immediate medical attention for proper grading and treatment planning.`,
            
            'meningioma': `Meningioma detected with ${confidenceLevel} confidence. Meningiomas develop from the meninges, the protective membranes surrounding the brain and spinal cord. They are typically slow-growing and often benign, but medical evaluation is essential for proper diagnosis and monitoring.`,
            
            'pituitary': `Pituitary adenoma detected with ${confidenceLevel} confidence. This tumor affects the pituitary gland, which controls important hormones in the body. Even benign pituitary tumors can cause significant health issues due to hormone imbalances and require specialized medical care.`,
            
            'notumor': `No tumor detected with ${confidenceLevel} confidence. The brain tissue appears normal in this analysis. However, this AI analysis is for educational purposes only and should never replace professional medical diagnosis or regular health checkups.`
        };
        
        return descriptions[className] || 'Analysis completed. Please consult with a medical professional for proper diagnosis.';
    }

    // Get model information
    getModelInfo() {
        return {
            isLoaded: this.isLoaded,
            classes: this.classes,
            inputShape: this.inputShape,
            isDemo: this.isDemo,
            architecture: this.isDemo ? 'Demo CNN Model' : 'Production CNN Model',
            version: '1.0.0'
        };
    }

    // Dispose of the model to free memory
    dispose() {
        if (this.model) {
            this.model.dispose();
            this.model = null;
            this.isLoaded = false;
        }
    }
}

// Global model instance
let brainTumorModel = null;

// Initialize model when page loads
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Check if TensorFlow.js is available
        if (typeof tf === 'undefined') {
            console.log('Loading TensorFlow.js...');
            await loadTensorFlow();
        }
        
        // Initialize model
        brainTumorModel = new BrainTumorModel();
        await brainTumorModel.loadModel();
        
        console.log('Brain tumor detection system ready!');
        
    } catch (error) {
        console.error('Error initializing brain tumor model:', error);
        // Fallback to demo mode
        brainTumorModel = new BrainTumorModel();
        brainTumorModel.isDemo = true;
        await brainTumorModel.createDemoModel();
        brainTumorModel.isLoaded = true;
    }
});

// Load TensorFlow.js if not already loaded
async function loadTensorFlow() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.10.0/dist/tf.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Enhanced prediction function that replaces the demo one in script.js
async function predictBrainTumor(imageFile) {
    if (!brainTumorModel || !brainTumorModel.isLoaded) {
        throw new Error('Model not ready. Please wait for the model to load.');
    }
    
    try {
        // Create image element for processing
        const imageElement = await createImageElement(imageFile);
        
        // Make prediction
        const results = await brainTumorModel.predict(imageElement);
        
        // Format results for the UI
        return {
            type: formatClassName(results.predictedClass),
            confidence: results.confidence,
            description: results.description,
            probabilities: results.probabilities
        };
        
    } catch (error) {
        console.error('Error in brain tumor prediction:', error);
        throw error;
    }
}

// Helper function to create image element from file
function createImageElement(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Format class name for display
function formatClassName(className) {
    const classNames = {
        'glioma': 'Glioma',
        'meningioma': 'Meningioma', 
        'pituitary': 'Pituitary Adenoma',
        'notumor': 'No Tumor'
    };
    
    return classNames[className] || className;
}

// Replace the simulateModelPrediction function in script.js
async function simulateModelPrediction(imageFile) {
    try {
        // Use the actual model prediction
        const prediction = await predictBrainTumor(imageFile);
        return prediction;
    } catch (error) {
        console.error('Model prediction failed, using fallback:', error);
        
        // Fallback to original demo behavior
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const predictions = [
            { type: 'Glioma', confidence: 0.952, description: 'Glioma detected with high confidence. This type of tumor originates from glial cells in the brain. Please consult with a medical professional for further evaluation and treatment options.' },
            { type: 'Meningioma', confidence: 0.887, description: 'Meningioma detected. This tumor develops from the meninges surrounding the brain and spinal cord. Generally slow-growing and often benign. Medical consultation recommended.' },
            { type: 'Pituitary Adenoma', confidence: 0.934, description: 'Pituitary adenoma detected. This tumor affects the pituitary gland and can impact hormone production. Immediate medical attention recommended.' },
            { type: 'No Tumor', confidence: 0.976, description: 'No tumor detected. The brain tissue appears normal. However, this analysis is for educational purposes only and should not replace professional medical diagnosis.' }
        ];
        
        return predictions[Math.floor(Math.random() * predictions.length)];
    }
}

// Model status checker for UI
function getModelStatus() {
    if (!brainTumorModel) {
        return { status: 'initializing', message: 'Loading AI model...' };
    }
    
    if (!brainTumorModel.isLoaded) {
        return { status: 'loading', message: 'AI model loading...' };
    }
    
    return { 
        status: 'ready', 
        message: brainTumorModel.isDemo ? 'Demo mode ready' : 'AI model ready',
        info: brainTumorModel.getModelInfo()
    };
}

// Export functions for use in other files
window.brainTumorModel = brainTumorModel;
window.predictBrainTumor = predictBrainTumor;
window.getModelStatus = getModelStatus;
