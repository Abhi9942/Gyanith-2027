import T from './three-170.js?v=summit16'

// The train camera looks only five metres ahead, including when looking out
// of a window. Pull focus separately, in metres along the optical axis.
export function focusDistance(s,range){
  const mix=T.MathUtils.lerp, ramp=(a,b)=>T.MathUtils.smoothstep(s,a,b)
  const approach=mix(range,4.6,ramp(.09,.56))
  const cabin=mix(approach,2.7,ramp(.56,.75))
  const plaza=mix(cabin,34,ramp(1.12,1.88))
  const skyline=mix(plaza,86,ramp(2,2.97))
  return mix(skyline,5.2,ramp(3.04,3.44))
}

export function makeLens(target,camera){
  target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  const focus={value:20}
  const material=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    uniforms:{img:{value:target.texture},depthMap:{value:target.depthTexture},
      planes:{value:new T.Vector2(camera.near,camera.far)},focus},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 u;
      uniform sampler2D img,depthMap;
      uniform vec2 planes;
      uniform float focus;
      float coc(vec2 uv){
        float depth=texture2D(depthMap,uv).x;
        float inverseZ=mix(1./planes.x,1./planes.y,depth);
        return clamp((1.-focus*inverseZ)*1.65,-3.5,2.1);
      }
      void main(){
        vec2 e=1./vec2(textureSize(img,0));
        float circle=coc(u);
        float radius=abs(circle)*clamp(.0013/e.y,.76,1.65);
        vec3 c=texture2D(img,u).rgb;
        vec3 b=texture2D(img,u,3.).rgb;
        vec3 a=texture2D(img,u,5.).rgb;
        if(radius>.45){
          // Hexagonal aperture. Reject nearer, sharper silhouettes at depth edges.
          vec2 offset=vec2(.79,0.);
          vec3 total=c;
          float weight=1.;
          for(int i=0;i<6;i++){
            vec2 uv=u+offset*e*radius;
            float sampleCircle=coc(uv);
            float w=1.-smoothstep(.32,1.55,circle-sampleCircle);
            total+=textureLod(img,uv,log2(max(1.,radius*.63))).rgb*w;
            weight+=w;
            offset=mat2(.5,.8660254,-.8660254,.5)*offset;
          }
          c=mix(c,total/weight,smoothstep(.45,1.05,radius));
        }else{
          vec3 side=(textureLod(img,u+e*vec2(.61,0.),0.).rgb+textureLod(img,u-e*vec2(.61,0.),0.).rgb+
                     textureLod(img,u+e*vec2(0.,.61),0.).rgb+textureLod(img,u-e*vec2(0.,.61),0.).rgb)*.25;
          c=mix(c,side,smoothstep(.11,.39,length(side-c))*.48);
        }
        c+=b*b*.17+a*a*.19;
        c=(c-.25)*1.11+.228;
        c*=1.-.61*dot(u-.5,u-.5);
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(13.67,89.21)))*43758.54)-.5)*.023;
        gl_FragColor=vec4(c,1.);
      }`
  })
  return {focus,quad:new T.Mesh(new T.PlaneGeometry(2,2),material)}
}

// Reuse the native directional map on the custom wet-street shader. Fade
// the last few texels of the plaza footprint instead of cutting at the edge.
export const pavementShadow=`
  #include <common>
  #include <packing>
  #include <shadowmap_pars_fragment>
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];
  #endif
  float shadeAt(vec3 point){
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      vec4 coordinate=directionalShadowMatrix[0]*vec4(point,1.);
      vec3 edge=abs(coordinate.xyz-.5);
      float fade=1.-smoothstep(.42,.5,max(max(edge.x,edge.y),edge.z));
      if(fade>0.){
        DirectionalLightShadow light=directionalLightShadows[0];
        float sun=getShadow(directionalShadowMap[0],light.shadowMapSize,1.,
                            light.shadowBias,light.shadowRadius,coordinate);
        return fade*(1.-sun);
      }
    #endif
    return 0.;
  }
`
