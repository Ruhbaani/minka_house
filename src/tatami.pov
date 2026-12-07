#version 3.7;
#include "functions.inc"

global_settings { assumed_gamma 1.0 }

#declare FloorWidth = 6.1;
#declare FloorDepth = 4.6;
#declare MatWidth = FloorWidth / 2;
#declare MatDepth = FloorDepth / 3;
#declare Border = 0.025;

//camera looks along -y axis, placed in the middle of the floor by default
camera {
  orthographic
  location <FloorWidth / 2, 5, FloorDepth / 2>
  direction <0, -1, 0>
  right x * FloorWidth
  up -z * FloorDepth
}

//
#declare StrawWeave = function(x, y, z) {
  0.50
  + 0.22 * sin(2 * pi * x / 0.018 + 0.55 * sin(2 * pi * z / 0.029))
         * cos(2 * pi * z / 0.029)
  + 0.18 * (f_noise3d(x * 37, 0, z * 11) - 0.5)
}

#declare Straw = texture {
  pigment {
    function { StrawWeave(x, y, z) }
    color_map {
      [0.15 color srgb <0.49, 0.42, 0.24>]
      [0.50 color srgb <0.72, 0.64, 0.40>]
      [0.85 color srgb <0.88, 0.81, 0.57>]
    }
  }
  finish { ambient 0 diffuse 0 emission 1 }
}

plane {
  y, 0
  pigment { color srgb <0.24, 0.22, 0.16> }
  finish { ambient 0 diffuse 0 emission 1 }
}

#for (Row, 0, 2)
  #for (Column, 0, 1)
    box {
      <Column * MatWidth + Border, 0.001, Row * MatDepth + Border>,
      <(Column + 1) * MatWidth - Border, 0.01, (Row + 1) * MatDepth - Border>
      texture { Straw }
    }
  #end
#end

                                                                
                                                                
                                                                