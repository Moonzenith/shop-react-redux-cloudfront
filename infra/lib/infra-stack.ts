import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as aws_s3 from 'aws-cdk-lib/aws-s3';
import * as aws_cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const bucket = new aws_s3.Bucket(this, 'Bucket', {
      blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
      objectOwnership: aws_s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
    });

    const distribution = new aws_cloudfront.Distribution(this, 'Distribution', {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy:
          aws_cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      defaultRootObject: 'index.html',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: bucket.bucketName,
    });

    new cdk.CfnOutput(this, 'DistributionId', {
      value: distribution.distributionId,
    });

    new cdk.CfnOutput(this, 'SiteUrl', {
      value: distribution.distributionDomainName,
    });
  }
}
