const fs = require('fs');
const { parse } = require('gltf-pipeline');
// Or just use basic javascript to parse gltf json
const path = require('path');

const glbPath = 'c:\\Users\\91867\\OneDrive\\Desktop\\dashboard\\frontend\\public\\models\\space_station.glb';
const buffer = fs.readFileSync(glbPath);

const magic = buffer.readUInt32LE(0);
if (magic === 0x46546C67) {
  console.log("Valid GLB");
  const jsonChunkLength = buffer.readUInt32LE(12);
  const jsonChunkType = buffer.readUInt32LE(16);
  if (jsonChunkType === 0x4E4F534A) {
    const jsonStr = buffer.toString('utf8', 20, 20 + jsonChunkLength);
    const json = JSON.parse(jsonStr);
    console.log("Nodes count:", json.nodes ? json.nodes.length : 0);
    console.log("Meshes count:", json.meshes ? json.meshes.length : 0);
    
    // find min and max from accessors that represent positions
    let hasPositions = false;
    if (json.meshes) {
      const mesh = json.meshes[0];
      const primitive = mesh.primitives[0];
      if (primitive && primitive.attributes && primitive.attributes.POSITION !== undefined) {
        const accessor = json.accessors[primitive.attributes.POSITION];
        console.log("Accessor 0 bounds:");
        console.log("Min:", accessor.min);
        console.log("Max:", accessor.max);
      }
    }
  }
}
