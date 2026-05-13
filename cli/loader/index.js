"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getLoader = getLoader;
var _getEvents = _interopRequireDefault(require("../modules/event/get-events"));
var _createOrganization = _interopRequireDefault(require("../modules/organizations/create-organization"));
var _listTopGroups = _interopRequireDefault(require("../modules/organizations/list-top-groups"));
var _listGroups = _interopRequireDefault(require("../modules/organizations/list-groups"));
var _getGroupsByUserId = _interopRequireDefault(require("../modules/organizations/get-groups-by-user-id"));
var _getGroup = _interopRequireDefault(require("../modules/organizations/get-group"));
var _updateOrganization = _interopRequireDefault(require("../modules/organizations/update-organization"));
var _deleteOrganization = _interopRequireDefault(require("../modules/organizations/delete-organization"));
var _transferGroup = _interopRequireDefault(require("../modules/organizations/transfer-group"));
var _uploadLogos = _interopRequireDefault(require("../modules/organizations/upload-logos"));
var _getGroupSetting = _interopRequireDefault(require("../modules/organizations/get-group-setting"));
var _updateGroupSetting = _interopRequireDefault(require("../modules/organizations/update-group-setting"));
var _listSubgroups = _interopRequireDefault(require("../modules/organizations/list-subgroups"));
var _getRepoAnnualRank = _interopRequireDefault(require("../modules/rank/get-repo-annual-rank"));
var _getRepoDailyRank = _interopRequireDefault(require("../modules/rank/get-repo-daily-rank"));
var _getLanguageList = _interopRequireDefault(require("../modules/rank/get-language-list"));
var _getRepoMonthlyRank = _interopRequireDefault(require("../modules/rank/get-repo-monthly-rank"));
var _getRepoWeeklyRank = _interopRequireDefault(require("../modules/rank/get-repo-weekly-rank"));
var _searchNpc = _interopRequireDefault(require("../modules/knowledge-base/search-npc"));
var _getKnowledgeBaseInfo = _interopRequireDefault(require("../modules/knowledge-base/get-knowledge-base-info"));
var _deleteKnowledgeBase = _interopRequireDefault(require("../modules/knowledge-base/delete-knowledge-base"));
var _queryKnowledgeBaseGet = _interopRequireDefault(require("../modules/knowledge-base/query-knowledge-base-get"));
var _queryKnowledgeBase = _interopRequireDefault(require("../modules/knowledge-base/query-knowledge-base"));
var _getModels = _interopRequireDefault(require("../modules/knowledge-base/get-models"));
var _listPublicRepos = _interopRequireDefault(require("../modules/search/list-public-repos"));
var _getUserInfo = _interopRequireDefault(require("../modules/users/get-user-info"));
var _updateUserInfo = _interopRequireDefault(require("../modules/users/update-user-info"));
var _autoCompleteSource = _interopRequireDefault(require("../modules/users/auto-complete-source"));
var _listEmail = _interopRequireDefault(require("../modules/users/list-email"));
var _listGpgKeys = _interopRequireDefault(require("../modules/users/list-gpg-keys"));
var _getUserInfoByName = _interopRequireDefault(require("../modules/users/get-user-info-by-name"));
var _listUserIssues = _interopRequireDefault(require("../modules/issues/list-user-issues"));
var _getIssueFiles = _interopRequireDefault(require("../modules/issues/get-issue-files"));
var _getIssueImgs = _interopRequireDefault(require("../modules/issues/get-issue-imgs"));
var _listIssues = _interopRequireDefault(require("../modules/issues/list-issues"));
var _createIssue = _interopRequireDefault(require("../modules/issues/create-issue"));
var _postAssetGroup = _interopRequireDefault(require("../modules/issues/post-asset-group"));
var _postIssueFileAssetUploadUrl = _interopRequireDefault(require("../modules/issues/post-issue-file-asset-upload-url"));
var _postIssueImageAssetUploadUrl = _interopRequireDefault(require("../modules/issues/post-issue-image-asset-upload-url"));
var _getIssue = _interopRequireDefault(require("../modules/issues/get-issue"));
var _updateIssue = _interopRequireDefault(require("../modules/issues/update-issue"));
var _listIssueActivities = _interopRequireDefault(require("../modules/issues/list-issue-activities"));
var _listIssueActivitiesLatest = _interopRequireDefault(require("../modules/issues/list-issue-activities-latest"));
var _listIssueAssignees = _interopRequireDefault(require("../modules/issues/list-issue-assignees"));
var _postIssueAssignees = _interopRequireDefault(require("../modules/issues/post-issue-assignees"));
var _deleteIssueAssignees = _interopRequireDefault(require("../modules/issues/delete-issue-assignees"));
var _patchIssueAssignees = _interopRequireDefault(require("../modules/issues/patch-issue-assignees"));
var _canUserBeAssignedToIssue = _interopRequireDefault(require("../modules/issues/can-user-be-assigned-to-issue"));
var _postIssueCommentFileAssetUploadUrl = _interopRequireDefault(require("../modules/issues/post-issue-comment-file-asset-upload-url"));
var _postIssueCommentImageAssetUploadUrl = _interopRequireDefault(require("../modules/issues/post-issue-comment-image-asset-upload-url"));
var _listIssueComments = _interopRequireDefault(require("../modules/issues/list-issue-comments"));
var _postIssueComment = _interopRequireDefault(require("../modules/issues/post-issue-comment"));
var _getIssueComment = _interopRequireDefault(require("../modules/issues/get-issue-comment"));
var _patchIssueComment = _interopRequireDefault(require("../modules/issues/patch-issue-comment"));
var _listIssueLabels = _interopRequireDefault(require("../modules/issues/list-issue-labels"));
var _putIssueLabels = _interopRequireDefault(require("../modules/issues/put-issue-labels"));
var _postIssueLabels = _interopRequireDefault(require("../modules/issues/post-issue-labels"));
var _deleteIssueLabels = _interopRequireDefault(require("../modules/issues/delete-issue-labels"));
var _deleteIssueLabel = _interopRequireDefault(require("../modules/issues/delete-issue-label"));
var _getIssueProperties = _interopRequireDefault(require("../modules/issues/get-issue-properties"));
var _updateIssueProperties = _interopRequireDefault(require("../modules/issues/update-issue-properties"));
var _listRepoVisibleProperties = _interopRequireDefault(require("../modules/issues/list-repo-visible-properties"));
var _listRepoInvisibleProperties = _interopRequireDefault(require("../modules/issues/list-repo-invisible-properties"));
var _getRepos = _interopRequireDefault(require("../modules/repositories/get-repos"));
var _getPinnedRepoById = _interopRequireDefault(require("../modules/repositories/get-pinned-repo-by-id"));
var _getReposByUserName = _interopRequireDefault(require("../modules/repositories/get-repos-by-user-name"));
var _getById = _interopRequireDefault(require("../modules/repositories/get-by-id"));
var _deleteRepo = _interopRequireDefault(require("../modules/repositories/delete-repo"));
var _updateRepo = _interopRequireDefault(require("../modules/repositories/update-repo"));
var _listForksRepos = _interopRequireDefault(require("../modules/repositories/list-forks-repos"));
var _transferRepo = _interopRequireDefault(require("../modules/repositories/transfer-repo"));
var _getPinnedRepoByGroup = _interopRequireDefault(require("../modules/repositories/get-pinned-repo-by-group"));
var _setPinnedRepoByGroup = _interopRequireDefault(require("../modules/repositories/set-pinned-repo-by-group"));
var _getGroupSubRepos = _interopRequireDefault(require("../modules/repositories/get-group-sub-repos"));
var _createRepo = _interopRequireDefault(require("../modules/repositories/create-repo"));
var _archiveRepo = _interopRequireDefault(require("../modules/repositories/archive-repo"));
var _unArchiveRepo = _interopRequireDefault(require("../modules/repositories/un-archive-repo"));
var _getUserAllStaredRepos = _interopRequireDefault(require("../modules/starring/get-user-all-stared-repos"));
var _getUserStaredRepos = _interopRequireDefault(require("../modules/starring/get-user-stared-repos"));
var _listStarUsers = _interopRequireDefault(require("../modules/starring/list-star-users"));
var _getUserActivitiesByDate = _interopRequireDefault(require("../modules/activities/get-user-activities-by-date"));
var _getUserRepoActivityDetails = _interopRequireDefault(require("../modules/activities/get-user-repo-activity-details"));
var _topContributors = _interopRequireDefault(require("../modules/activities/top-contributors"));
var _getFollowersByUserId = _interopRequireDefault(require("../modules/followers/get-followers-by-user-id"));
var _getFollowingByUserId = _interopRequireDefault(require("../modules/followers/get-following-by-user-id"));
var _deleteWorkspace = _interopRequireDefault(require("../modules/workspace/delete-workspace"));
var _listWorkspaces = _interopRequireDefault(require("../modules/workspace/list-workspaces"));
var _workspaceStop = _interopRequireDefault(require("../modules/workspace/workspace-stop"));
var _getWorkspaceDetail = _interopRequireDefault(require("../modules/workspace/get-workspace-detail"));
var _startWorkspace = _interopRequireDefault(require("../modules/workspace/start-workspace"));
var _listInheritMembersOfGroup = _interopRequireDefault(require("../modules/members/list-inherit-members-of-group"));
var _listMembersOfGroup = _interopRequireDefault(require("../modules/members/list-members-of-group"));
var _getMemberAccessLevelOfGroup = _interopRequireDefault(require("../modules/members/get-member-access-level-of-group"));
var _updateMembersOfGroup = _interopRequireDefault(require("../modules/members/update-members-of-group"));
var _addMembersOfGroup = _interopRequireDefault(require("../modules/members/add-members-of-group"));
var _deleteMembersOfGroup = _interopRequireDefault(require("../modules/members/delete-members-of-group"));
var _listMemberAccessLevelOfGroup = _interopRequireDefault(require("../modules/members/list-member-access-level-of-group"));
var _addMembersOfMission = _interopRequireDefault(require("../modules/members/add-members-of-mission"));
var _addMembersOfRegistry = _interopRequireDefault(require("../modules/members/add-members-of-registry"));
var _listInheritMembersOfRepo = _interopRequireDefault(require("../modules/members/list-inherit-members-of-repo"));
var _listMembersOfRepo = _interopRequireDefault(require("../modules/members/list-members-of-repo"));
var _getMemberAccessLevelOfRepo = _interopRequireDefault(require("../modules/members/get-member-access-level-of-repo"));
var _updateMembersOfRepo = _interopRequireDefault(require("../modules/members/update-members-of-repo"));
var _addMembersOfRepo = _interopRequireDefault(require("../modules/members/add-members-of-repo"));
var _deleteMembersOfRepo = _interopRequireDefault(require("../modules/members/delete-members-of-repo"));
var _listMemberAccessLevelOfRepo = _interopRequireDefault(require("../modules/members/list-member-access-level-of-repo"));
var _listAllMembers = _interopRequireDefault(require("../modules/members/list-all-members"));
var _listOutsideCollaborators = _interopRequireDefault(require("../modules/members/list-outside-collaborators"));
var _updateOutsideCollaborators = _interopRequireDefault(require("../modules/members/update-outside-collaborators"));
var _deleteOutsideCollaborators = _interopRequireDefault(require("../modules/members/delete-outside-collaborators"));
var _deleteMission = _interopRequireDefault(require("../modules/missions/delete-mission"));
var _getMissionViewConfig = _interopRequireDefault(require("../modules/missions/get-mission-view-config"));
var _postMissionViewConfig = _interopRequireDefault(require("../modules/missions/post-mission-view-config"));
var _getMissionViewList = _interopRequireDefault(require("../modules/missions/get-mission-view-list"));
var _putMissionViewList = _interopRequireDefault(require("../modules/missions/put-mission-view-list"));
var _postMissionViewList = _interopRequireDefault(require("../modules/missions/post-mission-view-list"));
var _getGroupSubMissions = _interopRequireDefault(require("../modules/missions/get-group-sub-missions"));
var _createMission = _interopRequireDefault(require("../modules/missions/create-mission"));
var _deleteRegistry = _interopRequireDefault(require("../modules/registries/delete-registry"));
var _listPackages = _interopRequireDefault(require("../modules/registries/list-packages"));
var _getPackage = _interopRequireDefault(require("../modules/registries/get-package"));
var _deletePackage = _interopRequireDefault(require("../modules/registries/delete-package"));
var _getPackageTagDetail = _interopRequireDefault(require("../modules/registries/get-package-tag-detail"));
var _deletePackageTag = _interopRequireDefault(require("../modules/registries/delete-package-tag"));
var _getPackageTagProvenance = _interopRequireDefault(require("../modules/registries/get-package-tag-provenance"));
var _listPackageTags = _interopRequireDefault(require("../modules/registries/list-package-tags"));
var _getGroupSubRegistries = _interopRequireDefault(require("../modules/registries/get-group-sub-registries"));
var _aiChatCompletions = _interopRequireDefault(require("../modules/ai/ai-chat-completions"));
var _deleteAsset = _interopRequireDefault(require("../modules/assets/delete-asset"));
var _getFiles = _interopRequireDefault(require("../modules/assets/get-files"));
var _getImgs = _interopRequireDefault(require("../modules/assets/get-imgs"));
var _listAssets = _interopRequireDefault(require("../modules/assets/list-assets"));
var _getBadge = _interopRequireDefault(require("../modules/badge/get-badge"));
var _listBadge = _interopRequireDefault(require("../modules/badge/list-badge"));
var _uploadBadge = _interopRequireDefault(require("../modules/badge/upload-badge"));
var _buildCrontabSync = _interopRequireDefault(require("../modules/build/build-crontab-sync"));
var _getBuildLogs = _interopRequireDefault(require("../modules/build/get-build-logs"));
var _getBuildStage = _interopRequireDefault(require("../modules/build/get-build-stage"));
var _buildLogsDelete = _interopRequireDefault(require("../modules/build/build-logs-delete"));
var _buildRunnerDownloadLog = _interopRequireDefault(require("../modules/build/build-runner-download-log"));
var _startBuild = _interopRequireDefault(require("../modules/build/start-build"));
var _getBuildStatus = _interopRequireDefault(require("../modules/build/get-build-status"));
var _stopBuild = _interopRequireDefault(require("../modules/build/stop-build"));
var _getCommitAssets = _interopRequireDefault(require("../modules/git/get-commit-assets"));
var _getArchiveCommitChangedFiles = _interopRequireDefault(require("../modules/git/get-archive-commit-changed-files"));
var _getArchiveCompareChangedFiles = _interopRequireDefault(require("../modules/git/get-archive-compare-changed-files"));
var _getArchive = _interopRequireDefault(require("../modules/git/get-archive"));
var _createBlob = _interopRequireDefault(require("../modules/git/create-blob"));
var _createBranchLock = _interopRequireDefault(require("../modules/git/create-branch-lock"));
var _deleteBranchLock = _interopRequireDefault(require("../modules/git/delete-branch-lock"));
var _listBranches = _interopRequireDefault(require("../modules/git/list-branches"));
var _createBranch = _interopRequireDefault(require("../modules/git/create-branch"));
var _getBranch = _interopRequireDefault(require("../modules/git/get-branch"));
var _deleteBranch = _interopRequireDefault(require("../modules/git/delete-branch"));
var _getCommitAnnotationsInBatch = _interopRequireDefault(require("../modules/git/get-commit-annotations-in-batch"));
var _getCommitAnnotations = _interopRequireDefault(require("../modules/git/get-commit-annotations"));
var _putCommitAnnotations = _interopRequireDefault(require("../modules/git/put-commit-annotations"));
var _deleteCommitAnnotation = _interopRequireDefault(require("../modules/git/delete-commit-annotation"));
var _getCommitAssetsBySha = _interopRequireDefault(require("../modules/git/get-commit-assets-by-sha"));
var _postCommitAssetUploadConfirmation = _interopRequireDefault(require("../modules/git/post-commit-asset-upload-confirmation"));
var _postCommitAssetUploadUrl = _interopRequireDefault(require("../modules/git/post-commit-asset-upload-url"));
var _deleteCommitAsset = _interopRequireDefault(require("../modules/git/delete-commit-asset"));
var _getCommitStatuses = _interopRequireDefault(require("../modules/git/get-commit-statuses"));
var _listCommits = _interopRequireDefault(require("../modules/git/list-commits"));
var _getCommit = _interopRequireDefault(require("../modules/git/get-commit"));
var _getCompareCommits = _interopRequireDefault(require("../modules/git/get-compare-commits"));
var _getContentWithoutPath = _interopRequireDefault(require("../modules/git/get-content-without-path"));
var _getContent = _interopRequireDefault(require("../modules/git/get-content"));
var _getHead = _interopRequireDefault(require("../modules/git/get-head"));
var _getRaw = _interopRequireDefault(require("../modules/git/get-raw"));
var _deleteTagAnnotation = _interopRequireDefault(require("../modules/git/delete-tag-annotation"));
var _getTagAnnotations = _interopRequireDefault(require("../modules/git/get-tag-annotations"));
var _putTagAnnotations = _interopRequireDefault(require("../modules/git/put-tag-annotations"));
var _listTags = _interopRequireDefault(require("../modules/git/list-tags"));
var _createTag = _interopRequireDefault(require("../modules/git/create-tag"));
var _getTag = _interopRequireDefault(require("../modules/git/get-tag"));
var _deleteTag = _interopRequireDefault(require("../modules/git/delete-tag"));
var _getPresignedLfsDownloadLink = _interopRequireDefault(require("../modules/git/get-presigned-lfs-download-link"));
var _getPrFiles = _interopRequireDefault(require("../modules/pulls/get-pr-files"));
var _deleteRepoFiles = _interopRequireDefault(require("../modules/pulls/delete-repo-files"));
var _getPrImgs = _interopRequireDefault(require("../modules/pulls/get-pr-imgs"));
var _deleteRepoImgs = _interopRequireDefault(require("../modules/pulls/delete-repo-imgs"));
var _listPullsByNumbers = _interopRequireDefault(require("../modules/pulls/list-pulls-by-numbers"));
var _listPulls = _interopRequireDefault(require("../modules/pulls/list-pulls"));
var _postPull = _interopRequireDefault(require("../modules/pulls/post-pull"));
var _getPull = _interopRequireDefault(require("../modules/pulls/get-pull"));
var _patchPull = _interopRequireDefault(require("../modules/pulls/patch-pull"));
var _listPullAssignees = _interopRequireDefault(require("../modules/pulls/list-pull-assignees"));
var _postPullAssignees = _interopRequireDefault(require("../modules/pulls/post-pull-assignees"));
var _deletePullAssignees = _interopRequireDefault(require("../modules/pulls/delete-pull-assignees"));
var _canUserBeAssignedToPull = _interopRequireDefault(require("../modules/pulls/can-user-be-assigned-to-pull"));
var _listPullComments = _interopRequireDefault(require("../modules/pulls/list-pull-comments"));
var _postPullComment = _interopRequireDefault(require("../modules/pulls/post-pull-comment"));
var _getPullComment = _interopRequireDefault(require("../modules/pulls/get-pull-comment"));
var _patchPullComment = _interopRequireDefault(require("../modules/pulls/patch-pull-comment"));
var _listPullCommitStatuses = _interopRequireDefault(require("../modules/pulls/list-pull-commit-statuses"));
var _listPullCommits = _interopRequireDefault(require("../modules/pulls/list-pull-commits"));
var _listPullFiles = _interopRequireDefault(require("../modules/pulls/list-pull-files"));
var _listPullLabels = _interopRequireDefault(require("../modules/pulls/list-pull-labels"));
var _putPullLabels = _interopRequireDefault(require("../modules/pulls/put-pull-labels"));
var _postPullLabels = _interopRequireDefault(require("../modules/pulls/post-pull-labels"));
var _deletePullLabels = _interopRequireDefault(require("../modules/pulls/delete-pull-labels"));
var _deletePullLabel = _interopRequireDefault(require("../modules/pulls/delete-pull-label"));
var _mergePull = _interopRequireDefault(require("../modules/pulls/merge-pull"));
var _postPullReviewers = _interopRequireDefault(require("../modules/pulls/post-pull-reviewers"));
var _deletePullReviewers = _interopRequireDefault(require("../modules/pulls/delete-pull-reviewers"));
var _listPullReviews = _interopRequireDefault(require("../modules/pulls/list-pull-reviews"));
var _postPullReview = _interopRequireDefault(require("../modules/pulls/post-pull-review"));
var _listPullReviewComments = _interopRequireDefault(require("../modules/pulls/list-pull-review-comments"));
var _postPullRequestReviewReply = _interopRequireDefault(require("../modules/pulls/post-pull-request-review-reply"));
var _uploadFiles = _interopRequireDefault(require("../modules/pulls/upload-files"));
var _uploadImgs = _interopRequireDefault(require("../modules/pulls/upload-imgs"));
var _listLabels = _interopRequireDefault(require("../modules/repo-labels/list-labels"));
var _postLabel = _interopRequireDefault(require("../modules/repo-labels/post-label"));
var _deleteLabel = _interopRequireDefault(require("../modules/repo-labels/delete-label"));
var _patchLabel = _interopRequireDefault(require("../modules/repo-labels/patch-label"));
var _listReleases = _interopRequireDefault(require("../modules/releases/list-releases"));
var _postRelease = _interopRequireDefault(require("../modules/releases/post-release"));
var _getReleasesAsset = _interopRequireDefault(require("../modules/releases/get-releases-asset"));
var _getLatestRelease = _interopRequireDefault(require("../modules/releases/get-latest-release"));
var _getReleaseByTag = _interopRequireDefault(require("../modules/releases/get-release-by-tag"));
var _getReleaseById = _interopRequireDefault(require("../modules/releases/get-release-by-id"));
var _deleteRelease = _interopRequireDefault(require("../modules/releases/delete-release"));
var _patchRelease = _interopRequireDefault(require("../modules/releases/patch-release"));
var _postReleaseAssetUploadConfirmation = _interopRequireDefault(require("../modules/releases/post-release-asset-upload-confirmation"));
var _postReleaseAssetUploadUrl = _interopRequireDefault(require("../modules/releases/post-release-asset-upload-url"));
var _getReleaseAsset = _interopRequireDefault(require("../modules/releases/get-release-asset"));
var _deleteReleaseAsset = _interopRequireDefault(require("../modules/releases/delete-release-asset"));
var _getRepoSecurityOverview = _interopRequireDefault(require("../modules/security/get-repo-security-overview"));
var _listBranchProtections = _interopRequireDefault(require("../modules/git-settings/list-branch-protections"));
var _postBranchProtection = _interopRequireDefault(require("../modules/git-settings/post-branch-protection"));
var _getBranchProtection = _interopRequireDefault(require("../modules/git-settings/get-branch-protection"));
var _deleteBranchProtection = _interopRequireDefault(require("../modules/git-settings/delete-branch-protection"));
var _patchBranchProtection = _interopRequireDefault(require("../modules/git-settings/patch-branch-protection"));
var _getPipelineSettings = _interopRequireDefault(require("../modules/git-settings/get-pipeline-settings"));
var _putPipelineSettings = _interopRequireDefault(require("../modules/git-settings/put-pipeline-settings"));
var _getPullRequestSettings = _interopRequireDefault(require("../modules/git-settings/get-pull-request-settings"));
var _putPullRequestSettings = _interopRequireDefault(require("../modules/git-settings/put-pull-request-settings"));
var _getPushLimitSettings = _interopRequireDefault(require("../modules/git-settings/get-push-limit-settings"));
var _putPushLimitSettings = _interopRequireDefault(require("../modules/git-settings/put-push-limit-settings"));
var _getSpecialAmount = _interopRequireDefault(require("../modules/charge/get-special-amount"));
var _listCodeIssueOpenApi = _interopRequireDefault(require("../modules/repo-code-issue/list-code-issue-open-api"));
var _getCodeIssueDetailOpenApi = _interopRequireDefault(require("../modules/repo-code-issue/get-code-issue-detail-open-api"));
var _getRepoContributorTrend = _interopRequireDefault(require("../modules/repo-contributor/get-repo-contributor-trend"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const loaderMap = {
  "event": {
    "get-events": _getEvents.default
  },
  "organizations": {
    "create-organization": _createOrganization.default,
    "list-top-groups": _listTopGroups.default,
    "list-groups": _listGroups.default,
    "get-groups-by-user-id": _getGroupsByUserId.default,
    "get-group": _getGroup.default,
    "update-organization": _updateOrganization.default,
    "delete-organization": _deleteOrganization.default,
    "transfer-group": _transferGroup.default,
    "upload-logos": _uploadLogos.default,
    "get-group-setting": _getGroupSetting.default,
    "update-group-setting": _updateGroupSetting.default,
    "list-subgroups": _listSubgroups.default
  },
  "rank": {
    "get-repo-annual-rank": _getRepoAnnualRank.default,
    "get-repo-daily-rank": _getRepoDailyRank.default,
    "get-language-list": _getLanguageList.default,
    "get-repo-monthly-rank": _getRepoMonthlyRank.default,
    "get-repo-weekly-rank": _getRepoWeeklyRank.default
  },
  "knowledge-base": {
    "search-npc": _searchNpc.default,
    "get-knowledge-base-info": _getKnowledgeBaseInfo.default,
    "delete-knowledge-base": _deleteKnowledgeBase.default,
    "query-knowledge-base-get": _queryKnowledgeBaseGet.default,
    "query-knowledge-base": _queryKnowledgeBase.default,
    "get-models": _getModels.default
  },
  "search": {
    "list-public-repos": _listPublicRepos.default
  },
  "users": {
    "get-user-info": _getUserInfo.default,
    "update-user-info": _updateUserInfo.default,
    "auto-complete-source": _autoCompleteSource.default,
    "list-email": _listEmail.default,
    "list-gpg-keys": _listGpgKeys.default,
    "get-user-info-by-name": _getUserInfoByName.default
  },
  "issues": {
    "list-user-issues": _listUserIssues.default,
    "get-issue-files": _getIssueFiles.default,
    "get-issue-imgs": _getIssueImgs.default,
    "list-issues": _listIssues.default,
    "create-issue": _createIssue.default,
    "post-asset-group": _postAssetGroup.default,
    "post-issue-file-asset-upload-url": _postIssueFileAssetUploadUrl.default,
    "post-issue-image-asset-upload-url": _postIssueImageAssetUploadUrl.default,
    "get-issue": _getIssue.default,
    "update-issue": _updateIssue.default,
    "list-issue-activities": _listIssueActivities.default,
    "list-issue-activities-latest": _listIssueActivitiesLatest.default,
    "list-issue-assignees": _listIssueAssignees.default,
    "post-issue-assignees": _postIssueAssignees.default,
    "delete-issue-assignees": _deleteIssueAssignees.default,
    "patch-issue-assignees": _patchIssueAssignees.default,
    "can-user-be-assigned-to-issue": _canUserBeAssignedToIssue.default,
    "post-issue-comment-file-asset-upload-url": _postIssueCommentFileAssetUploadUrl.default,
    "post-issue-comment-image-asset-upload-url": _postIssueCommentImageAssetUploadUrl.default,
    "list-issue-comments": _listIssueComments.default,
    "post-issue-comment": _postIssueComment.default,
    "get-issue-comment": _getIssueComment.default,
    "patch-issue-comment": _patchIssueComment.default,
    "list-issue-labels": _listIssueLabels.default,
    "put-issue-labels": _putIssueLabels.default,
    "post-issue-labels": _postIssueLabels.default,
    "delete-issue-labels": _deleteIssueLabels.default,
    "delete-issue-label": _deleteIssueLabel.default,
    "get-issue-properties": _getIssueProperties.default,
    "update-issue-properties": _updateIssueProperties.default,
    "list-repo-visible-properties": _listRepoVisibleProperties.default,
    "list-repo-invisible-properties": _listRepoInvisibleProperties.default
  },
  "repositories": {
    "get-repos": _getRepos.default,
    "get-pinned-repo-by-id": _getPinnedRepoById.default,
    "get-repos-by-user-name": _getReposByUserName.default,
    "get-by-id": _getById.default,
    "delete-repo": _deleteRepo.default,
    "update-repo": _updateRepo.default,
    "list-forks-repos": _listForksRepos.default,
    "transfer-repo": _transferRepo.default,
    "get-pinned-repo-by-group": _getPinnedRepoByGroup.default,
    "set-pinned-repo-by-group": _setPinnedRepoByGroup.default,
    "get-group-sub-repos": _getGroupSubRepos.default,
    "create-repo": _createRepo.default,
    "archive-repo": _archiveRepo.default,
    "un-archive-repo": _unArchiveRepo.default
  },
  "starring": {
    "get-user-all-stared-repos": _getUserAllStaredRepos.default,
    "get-user-stared-repos": _getUserStaredRepos.default,
    "list-star-users": _listStarUsers.default
  },
  "activities": {
    "get-user-activities-by-date": _getUserActivitiesByDate.default,
    "get-user-repo-activity-details": _getUserRepoActivityDetails.default,
    "top-contributors": _topContributors.default
  },
  "followers": {
    "get-followers-by-user-id": _getFollowersByUserId.default,
    "get-following-by-user-id": _getFollowingByUserId.default
  },
  "workspace": {
    "delete-workspace": _deleteWorkspace.default,
    "list-workspaces": _listWorkspaces.default,
    "workspace-stop": _workspaceStop.default,
    "get-workspace-detail": _getWorkspaceDetail.default,
    "start-workspace": _startWorkspace.default
  },
  "members": {
    "list-inherit-members-of-group": _listInheritMembersOfGroup.default,
    "list-members-of-group": _listMembersOfGroup.default,
    "get-member-access-level-of-group": _getMemberAccessLevelOfGroup.default,
    "update-members-of-group": _updateMembersOfGroup.default,
    "add-members-of-group": _addMembersOfGroup.default,
    "delete-members-of-group": _deleteMembersOfGroup.default,
    "list-member-access-level-of-group": _listMemberAccessLevelOfGroup.default,
    "add-members-of-mission": _addMembersOfMission.default,
    "add-members-of-registry": _addMembersOfRegistry.default,
    "list-inherit-members-of-repo": _listInheritMembersOfRepo.default,
    "list-members-of-repo": _listMembersOfRepo.default,
    "get-member-access-level-of-repo": _getMemberAccessLevelOfRepo.default,
    "update-members-of-repo": _updateMembersOfRepo.default,
    "add-members-of-repo": _addMembersOfRepo.default,
    "delete-members-of-repo": _deleteMembersOfRepo.default,
    "list-member-access-level-of-repo": _listMemberAccessLevelOfRepo.default,
    "list-all-members": _listAllMembers.default,
    "list-outside-collaborators": _listOutsideCollaborators.default,
    "update-outside-collaborators": _updateOutsideCollaborators.default,
    "delete-outside-collaborators": _deleteOutsideCollaborators.default
  },
  "missions": {
    "delete-mission": _deleteMission.default,
    "get-mission-view-config": _getMissionViewConfig.default,
    "post-mission-view-config": _postMissionViewConfig.default,
    "get-mission-view-list": _getMissionViewList.default,
    "put-mission-view-list": _putMissionViewList.default,
    "post-mission-view-list": _postMissionViewList.default,
    "get-group-sub-missions": _getGroupSubMissions.default,
    "create-mission": _createMission.default
  },
  "registries": {
    "delete-registry": _deleteRegistry.default,
    "list-packages": _listPackages.default,
    "get-package": _getPackage.default,
    "delete-package": _deletePackage.default,
    "get-package-tag-detail": _getPackageTagDetail.default,
    "delete-package-tag": _deletePackageTag.default,
    "get-package-tag-provenance": _getPackageTagProvenance.default,
    "list-package-tags": _listPackageTags.default,
    "get-group-sub-registries": _getGroupSubRegistries.default
  },
  "ai": {
    "ai-chat-completions": _aiChatCompletions.default
  },
  "assets": {
    "delete-asset": _deleteAsset.default,
    "get-files": _getFiles.default,
    "get-imgs": _getImgs.default,
    "list-assets": _listAssets.default
  },
  "badge": {
    "get-badge": _getBadge.default,
    "list-badge": _listBadge.default,
    "upload-badge": _uploadBadge.default
  },
  "build": {
    "build-crontab-sync": _buildCrontabSync.default,
    "get-build-logs": _getBuildLogs.default,
    "get-build-stage": _getBuildStage.default,
    "build-logs-delete": _buildLogsDelete.default,
    "build-runner-download-log": _buildRunnerDownloadLog.default,
    "start-build": _startBuild.default,
    "get-build-status": _getBuildStatus.default,
    "stop-build": _stopBuild.default
  },
  "git": {
    "get-commit-assets": _getCommitAssets.default,
    "get-archive-commit-changed-files": _getArchiveCommitChangedFiles.default,
    "get-archive-compare-changed-files": _getArchiveCompareChangedFiles.default,
    "get-archive": _getArchive.default,
    "create-blob": _createBlob.default,
    "create-branch-lock": _createBranchLock.default,
    "delete-branch-lock": _deleteBranchLock.default,
    "list-branches": _listBranches.default,
    "create-branch": _createBranch.default,
    "get-branch": _getBranch.default,
    "delete-branch": _deleteBranch.default,
    "get-commit-annotations-in-batch": _getCommitAnnotationsInBatch.default,
    "get-commit-annotations": _getCommitAnnotations.default,
    "put-commit-annotations": _putCommitAnnotations.default,
    "delete-commit-annotation": _deleteCommitAnnotation.default,
    "get-commit-assets-by-sha": _getCommitAssetsBySha.default,
    "post-commit-asset-upload-confirmation": _postCommitAssetUploadConfirmation.default,
    "post-commit-asset-upload-url": _postCommitAssetUploadUrl.default,
    "delete-commit-asset": _deleteCommitAsset.default,
    "get-commit-statuses": _getCommitStatuses.default,
    "list-commits": _listCommits.default,
    "get-commit": _getCommit.default,
    "get-compare-commits": _getCompareCommits.default,
    "get-content-without-path": _getContentWithoutPath.default,
    "get-content": _getContent.default,
    "get-head": _getHead.default,
    "get-raw": _getRaw.default,
    "delete-tag-annotation": _deleteTagAnnotation.default,
    "get-tag-annotations": _getTagAnnotations.default,
    "put-tag-annotations": _putTagAnnotations.default,
    "list-tags": _listTags.default,
    "create-tag": _createTag.default,
    "get-tag": _getTag.default,
    "delete-tag": _deleteTag.default,
    "get-presigned-lfs-download-link": _getPresignedLfsDownloadLink.default
  },
  "pulls": {
    "get-pr-files": _getPrFiles.default,
    "delete-repo-files": _deleteRepoFiles.default,
    "get-pr-imgs": _getPrImgs.default,
    "delete-repo-imgs": _deleteRepoImgs.default,
    "list-pulls-by-numbers": _listPullsByNumbers.default,
    "list-pulls": _listPulls.default,
    "post-pull": _postPull.default,
    "get-pull": _getPull.default,
    "patch-pull": _patchPull.default,
    "list-pull-assignees": _listPullAssignees.default,
    "post-pull-assignees": _postPullAssignees.default,
    "delete-pull-assignees": _deletePullAssignees.default,
    "can-user-be-assigned-to-pull": _canUserBeAssignedToPull.default,
    "list-pull-comments": _listPullComments.default,
    "post-pull-comment": _postPullComment.default,
    "get-pull-comment": _getPullComment.default,
    "patch-pull-comment": _patchPullComment.default,
    "list-pull-commit-statuses": _listPullCommitStatuses.default,
    "list-pull-commits": _listPullCommits.default,
    "list-pull-files": _listPullFiles.default,
    "list-pull-labels": _listPullLabels.default,
    "put-pull-labels": _putPullLabels.default,
    "post-pull-labels": _postPullLabels.default,
    "delete-pull-labels": _deletePullLabels.default,
    "delete-pull-label": _deletePullLabel.default,
    "merge-pull": _mergePull.default,
    "post-pull-reviewers": _postPullReviewers.default,
    "delete-pull-reviewers": _deletePullReviewers.default,
    "list-pull-reviews": _listPullReviews.default,
    "post-pull-review": _postPullReview.default,
    "list-pull-review-comments": _listPullReviewComments.default,
    "post-pull-request-review-reply": _postPullRequestReviewReply.default,
    "upload-files": _uploadFiles.default,
    "upload-imgs": _uploadImgs.default
  },
  "repo-labels": {
    "list-labels": _listLabels.default,
    "post-label": _postLabel.default,
    "delete-label": _deleteLabel.default,
    "patch-label": _patchLabel.default
  },
  "releases": {
    "list-releases": _listReleases.default,
    "post-release": _postRelease.default,
    "get-releases-asset": _getReleasesAsset.default,
    "get-latest-release": _getLatestRelease.default,
    "get-release-by-tag": _getReleaseByTag.default,
    "get-release-by-id": _getReleaseById.default,
    "delete-release": _deleteRelease.default,
    "patch-release": _patchRelease.default,
    "post-release-asset-upload-confirmation": _postReleaseAssetUploadConfirmation.default,
    "post-release-asset-upload-url": _postReleaseAssetUploadUrl.default,
    "get-release-asset": _getReleaseAsset.default,
    "delete-release-asset": _deleteReleaseAsset.default
  },
  "security": {
    "get-repo-security-overview": _getRepoSecurityOverview.default
  },
  "git-settings": {
    "list-branch-protections": _listBranchProtections.default,
    "post-branch-protection": _postBranchProtection.default,
    "get-branch-protection": _getBranchProtection.default,
    "delete-branch-protection": _deleteBranchProtection.default,
    "patch-branch-protection": _patchBranchProtection.default,
    "get-pipeline-settings": _getPipelineSettings.default,
    "put-pipeline-settings": _putPipelineSettings.default,
    "get-pull-request-settings": _getPullRequestSettings.default,
    "put-pull-request-settings": _putPullRequestSettings.default,
    "get-push-limit-settings": _getPushLimitSettings.default,
    "put-push-limit-settings": _putPushLimitSettings.default
  },
  "charge": {
    "get-special-amount": _getSpecialAmount.default
  },
  "repo-code-issue": {
    "list-code-issue-open-api": _listCodeIssueOpenApi.default,
    "get-code-issue-detail-open-api": _getCodeIssueDetailOpenApi.default
  },
  "repo-contributor": {
    "get-repo-contributor-trend": _getRepoContributorTrend.default
  }
};
function getLoader(module, tool) {
  return loaderMap[module]?.[tool];
}