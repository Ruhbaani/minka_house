#version 3.7;
#include "colors.inc"

global_settings {
    assumed_gamma 1.0
}

camera {
    location <6, 3.5, -7>
    look_at <0, 1.8, 1>
    angle 45
}

light_source {
    <-5, 8, -10>
    color rgb <0.65, 0.65, 0.65>
}

light_source {
    <5, 6, -5>
    color rgb <0.25, 0.25, 0.25>
}

#declare ShowerGlass = texture {
    pigment {
        bozo
        turbulence 0.35
        color_map {
            [0.0 color rgbt <0.72, 0.86, 0.90, 0.78>]
            [1.0 color rgbt <0.86, 0.95, 0.97, 0.90>]
        }
        scale <0.06, 0.18, 0.06>
    }
    normal {
        bumps 0.06
        scale 0.025
    }
    finish {
        diffuse 0.1
        reflection 0
        specular 0
    }
}

#declare WaterDroplet = texture {
    pigment { color rgb <0.76, 0.89, 0.94> }
    finish {
        ambient 0.1
        diffuse 0.65
        reflection 0
        specular 0
    }
}

box {
    <-5, 0, -5>, <5, 0.1, 5>
    texture {
        pigment { color rgb <0.85, 0.85, 0.82> }
        finish {
            diffuse 0.8
            reflection 0.03
        }
    }
}

box {
    <-5, 0, 4.8>, <5, 5, 5>
    texture {
        pigment { color rgb <0.95, 0.95, 0.95> }
        finish { diffuse 0.9 }
    }
}

box {
    <-5, 0, -5>, <-4.8, 5, 5>
    texture {
        pigment { color rgb <0.94, 0.94, 0.94> }
        finish { diffuse 0.9 }
    }
}

box {
    <-1.2, 0.8, 2.2>, <1.2, 1.6, 3.5>
    texture {
        pigment { color rgb <0.92, 0.92, 0.92> }
        finish {
            diffuse 0.8
            reflection 0.05
        }
    }
}

box {
    <0.8, 0.1, -1.5>, <0.9, 3.8, 2.5>
    texture { ShowerGlass }
    interior {
        ior 1.0
    }
}

#declare ShowerDropSeed = seed(57291);
#for (Drop, 0, 139)
    #declare DropY = 0.14 + rand(ShowerDropSeed) * 3.58;
    #declare DropZ = -1.46 + rand(ShowerDropSeed) * 3.92;
    #declare DropRadius = 0.012 + rand(ShowerDropSeed) * 0.018;

    sphere {
        <0, 0, 0>, DropRadius
        scale <0.72, 1.35, 0.72>
        translate <0.8 - DropRadius * 0.72 * 0.65, DropY, DropZ>
        texture { WaterDroplet }
    }
    sphere {
        <0, 0, 0>, DropRadius
        scale <0.72, 1.35, 0.72>
        translate <0.9 + DropRadius * 0.72 * 0.65, DropY, DropZ>
        texture { WaterDroplet }
    }
#end

box {
    <0.75, 3.8, -1.5>, <0.95, 3.9, 2.5>
    texture {
        pigment { color rgb <0.7, 0.7, 0.72> }
        finish {
            diffuse 0.6
            reflection 0.2
            specular 0.6
        }
    }
}